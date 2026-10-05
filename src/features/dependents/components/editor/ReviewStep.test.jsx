import React from "react";
import {afterEach, beforeEach, describe, expect, test, vi} from "vitest";
import {act, cleanup, fireEvent, render, renderHook, screen} from "@testing-library/react";
import {MemoryRouter, Route, Routes} from "react-router-dom";
import {toast, ToastContainer} from "react-toastify";
import {ReviewFixture as ReviewStep} from "../../../../test/DependentFixtures";
import {useObjectUrls} from "../../../../hooks/useObjectUrls";
import {hydrateForms} from "../../model/profileForm";
import {addNewDependent, getNewDependentKey} from "../../../../services/firebase/dependents";
import {uploadFile} from "../../../../services/firebase/storage";
import {dependent, owner} from "../../../../test/fixtures";

vi.mock("../../../../services/firebase/auth", async () => (await import("../../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/accounts", async () => (await import("../../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/dependents", async () => (await import("../../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/sharing", async () => (await import("../../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/storage", async () => (await import("../../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../../hooks/useAuthState", async () => (await import("../../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../../hooks/useDbData", async () => (await import("../../../../test/firebaseMock")).firebaseMock);

const user = {uid: owner.id};
const allUsers = {[owner.id]: owner};

const createDeferred = () => {
    let resolve;
    const promise = new Promise((res) => {
        resolve = res;
    });

    return {promise, resolve};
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
