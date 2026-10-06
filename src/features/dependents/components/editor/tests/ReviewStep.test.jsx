import React from "react";
import {afterEach, beforeEach, describe, expect, test, vi} from "vitest";
import {act, cleanup, fireEvent, render, renderHook, screen} from "@testing-library/react";
import {MemoryRouter, Route, Routes} from "react-router-dom";
import {toast, ToastContainer} from "react-toastify";
import {ReviewFixture as ReviewStep} from "../../../../../tests/DependentFixtures";
import {useObjectUrls} from "../../../../../hooks/useObjectUrls";
import {useDependentSave} from "../../../hooks/useDependentSave";
import {hydrateForms} from "../../../model/profileForm";
import {addNewDependent, getNewDependentKey} from "../../../../../services/firebase/dependents";
import {uploadFile} from "../../../../../services/firebase/storage";
import {dependent, owner} from "../../../../../tests/fixtures";

vi.mock("../../../../../services/firebase/auth", async () => (await import("../../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../../services/firebase/accounts", async () => (await import("../../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../../services/firebase/dependents", async () => (await import("../../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../../services/firebase/sharing", async () => (await import("../../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../../services/firebase/storage", async () => (await import("../../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../../hooks/useAuthState", async () => (await import("../../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../../hooks/useDbData", async () => (await import("../../../../../tests/firebaseMock")).firebaseMock);

const user = {uid: owner.id};
const allUsers = {[owner.id]: owner};

const createDeferred = () => {
    let resolve;
    let reject;
    const promise = new Promise((res, rej) => {
        resolve = res;
        reject = rej;
    });

    return {promise, resolve, reject};
};

const renderReview = async (forms) => {
    render(
        <MemoryRouter initialEntries={["/review"]}>
            <ToastContainer/>
            <Routes>
                <Route path="/review"
                    element={<ReviewStep forms={forms} user={user} allUsers={allUsers} prevStep={vi.fn()}/>}/>
                <Route path="/dependents" element={<div>Dependents page</div>}/>
            </Routes>
        </MemoryRouter>
    );

    // ToastContainer registers on a timer after mount.
    await act(async () => {
        await new Promise((resolve) => {
            setTimeout(resolve, 0);
        });
    });
};

const clickSubmit = async () => {
    await act(async () => {
        fireEvent.click(screen.getByRole("button", {name: "Submit"}));
    });
};

describe("ReviewStep save flow (create)", () => {
    beforeEach(() => {
        addNewDependent.mockReset();
        getNewDependentKey.mockReset().mockReturnValue("new-id");
        uploadFile.mockReset();
        URL.createObjectURL = vi.fn(() => "blob:preview");
        URL.revokeObjectURL = vi.fn();
    });

    afterEach(() => {
        act(() => {
            toast.dismiss();
        });
        cleanup();
        toast.dismiss.mockRestore?.();
        toast.error.mockRestore?.();
        toast.update.mockRestore?.();
    });

    test("while a create is pending, Submit and Back are locked and repeat clicks do not write", async () => {
        const pending = createDeferred();
        addNewDependent.mockReturnValue(pending.promise);
        await renderReview(hydrateForms(dependent));

        const submit = screen.getByRole("button", {name: "Submit"});
        await act(async () => {
            fireEvent.click(submit);
            fireEvent.click(submit);
        });

        expect(addNewDependent).toHaveBeenCalledTimes(1);
        expect(screen.getByRole("button", {name: "Back"}).disabled).toBe(true);
        // Mantine's loading state blocks pointer input; the save hook's ref guard blocks the rest.
        expect(screen.getByRole("button", {name: "Submit"}).hasAttribute("data-loading")).toBe(true);

        await act(async () => {
            pending.resolve(true);
        });
        expect(await screen.findByText("Dependents page")).toBeTruthy();
    });

    test.each(["success", "rejection"])("leaving during an upload quietly cancels the save after upload %s", async (outcome) => {
        const upload = createDeferred();
        uploadFile.mockReturnValue(upload.promise);
        const dismiss = vi.spyOn(toast, "dismiss");
        const error = vi.spyOn(toast, "error");
        const update = vi.spyOn(toast, "update");
        const onSaved = vi.fn();
        const forms = hydrateForms(dependent);
        forms.documents.immunizationFile = new File(["x"], "shots.pdf", {type: "application/pdf"});
        const {result, unmount} = renderHook(() => useDependentSave({user, allUsers, onSaved}));

        let saving;
        act(() => {
            saving = result.current.save(forms);
        });
        unmount();
        expect(dismiss).toHaveBeenCalled();

        await act(async () => {
            if (outcome === "success") {
                upload.resolve([true, "https://files.example.test/shots.pdf"]);
            } else {
                upload.reject(new Error("Upload failed after leaving"));
            }
            await saving;
        });

        expect(addNewDependent).not.toHaveBeenCalled();
        expect(onSaved).not.toHaveBeenCalled();
        expect(error).not.toHaveBeenCalled();
        expect(update).not.toHaveBeenCalled();
    });

    test("leaving after a write starts keeps its real outcome without navigating", async () => {
        const write = createDeferred();
        addNewDependent.mockReturnValue(write.promise);
        const dismiss = vi.spyOn(toast, "dismiss");
        const update = vi.spyOn(toast, "update");
        const onSaved = vi.fn();
        const {result, unmount} = renderHook(() => useDependentSave({user, allUsers, onSaved}));

        let saving;
        await act(async () => {
            saving = result.current.save(hydrateForms(dependent));
        });
        expect(addNewDependent).toHaveBeenCalledTimes(1);
        unmount();
        expect(dismiss).not.toHaveBeenCalled();

        await act(async () => {
            write.resolve(true);
            await saving;
        });
        expect(update).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({type: "success", isLoading: false}));
        expect(onSaved).not.toHaveBeenCalled();
    });

    test("a retry reuses files uploaded by the failed attempt", async () => {
        addNewDependent.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
        uploadFile.mockResolvedValue([true, "https://files.example.test/shots.pdf"]);
        const forms = hydrateForms(dependent);
        forms.documents.immunizationFile = new File(["x"], "shots.pdf", {type: "application/pdf"});
        await renderReview(forms);

        await clickSubmit();
        expect(await screen.findByText(/Something went wrong/)).toBeTruthy();
        await clickSubmit();

        expect(await screen.findByText("Dependents page")).toBeTruthy();
        expect(uploadFile).toHaveBeenCalledTimes(1);
        expect(addNewDependent.mock.calls[1][0].documents.immunizationFile).toEqual({
            fileName: "shots.pdf", fileLink: "https://files.example.test/shots.pdf",
        });
    });
});

describe("useObjectUrls", () => {
    test("revokes the old preview when a file is replaced", () => {
        let count = 0;
        URL.createObjectURL = vi.fn(() => {
            count += 1;
            return `blob:${count}`;
        });
        URL.revokeObjectURL = vi.fn();
        const first = new File(["a"], "a.png");
        const second = new File(["b"], "b.png");

        const {result, rerender, unmount} = renderHook(({file}) => useObjectUrls({photo: file, other: null}),
            {initialProps: {file: first}});
        expect(result.current).toEqual({photo: "blob:1"});

        rerender({file: second});
        expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:1");
        expect(result.current).toEqual({photo: "blob:2"});

        unmount();
        expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:2");
    });
});
