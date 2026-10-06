import React from "react";
import {afterEach, beforeEach, describe, expect, test, vi} from "vitest";
import {act, cleanup, fireEvent, render, screen, waitFor} from "@testing-library/react";
import {MemoryRouter, Route, Routes} from "react-router-dom";
import {toast, ToastContainer} from "react-toastify";
import {EditorFixture as CreateDependentProfileForm, EditorFixture as EditDependentProfileForm,
    ReviewFixture} from "../../../../../tests/DependentFixtures";
const ReviewPage = (props) => <ReviewFixture forms={{basic: props.basicFormData, emergency: props.emergencyFormData,
    education: props.educationFormData, generalCare: props.generalCareFormData, documents: props.documentsFormData,
    reminders: props.reminderFormData}} previous={props.isEditMode ? {...dependent, id: props.dependentId,
    basic: props.oldBasicFormData, documents: props.oldDocumentsFormData} : null}
    user={props.user} allUsers={props.allUsers} prevStep={props.prevStep}/>;
import {addNewDependent, getNewDependentKey, updateDependent} from "../../../../../services/firebase/dependents";
import {uploadFile} from "../../../../../services/firebase/storage";
import {dependent, owner} from "../../../../../tests/fixtures";

vi.mock("../../../../../services/firebase/auth", async () => (await import("../../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../../services/firebase/accounts", async () => (await import("../../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../../services/firebase/dependents", async () => (await import("../../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../../services/firebase/sharing", async () => (await import("../../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../../services/firebase/storage", async () => (await import("../../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../../hooks/useAuthState", async () => (await import("../../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../../hooks/useDbData", async () => (await import("../../../../../tests/firebaseMock")).firebaseMock);

const DEPENDENTS_PAGE = "Dependents page";
const ERROR_TOAST = /Hmm\.\.\. Something went wrong/i;
const user = {uid: owner.id};
const allUsers = {[owner.id]: owner};

const createDeferred = () => {
    let resolve;
    const promise = new Promise((res) => {
        resolve = res;
    });

    return {promise, resolve};
};

// ToastContainer registers on a timer after mount; in the app it mounts long before a click.
const waitForToastContainer = async () => {
    await act(async () => {
        await new Promise((resolve) => {
            setTimeout(resolve, 0);
        });
    });
};

const renderRoute = async (element, state = null) => {
    const view = render(
        <MemoryRouter initialEntries={[{pathname: "/wizard", state}]}>
            <ToastContainer/>
            <Routes>
                <Route path="/wizard" element={element}/>
                <Route path="/dependents" element={<div>{DEPENDENTS_PAGE}</div>}/>
            </Routes>
        </MemoryRouter>
    );

    await waitForToastContainer();
    return view;
};

const clickNext = async () => {
    await act(async () => {
        fireEvent.click(screen.getByRole("button", {name: "Next"}));
    });
};

const clickSubmit = async () => {
    await act(async () => {
        fireEvent.click(screen.getByRole("button", {name: "Submit"}));
    });
};

// Router state is also supplied so the same test exercises the legacy snapshot path.
const renderEdit = () => renderRoute(
    <EditDependentProfileForm user={user} allUsers={allUsers} dependent={dependent}/>,
    dependent
);

// Six valid "Next" clicks move a prefilled edit wizard from Basic to Review.
const goToReview = async () => {
    for (let step = 0; step < 6; step += 1) {
        await clickNext();
    }

    expect(screen.getByText("Review")).toBeTruthy();
};

// Review-step form state shaped like the wizard keeps it (strings, Date, File or null).
const reviewForms = (overrides = {}) => ({
    basicFormData: {
        ...dependent.basic,
        birthday: new Date(dependent.basic.birthday),
        phoneNumber: "",
        profilePic: null,
    },
    emergencyFormData: {...dependent.emergency},
    educationFormData: {
        ...dependent.education,
        startTime: "",
        endTime: "",
        busNumber: "",
        busTime: "",
    },
    generalCareFormData: {
        ...dependent.generalCare,
        bedTime: "",
        medicationSchedule: "",
        allergies: "Peanuts",
        currentMedications: "Inhaler",
    },
    documentsFormData: {
        immunizationFile: null,
        insuranceCard: null,
        esaDocuments: null,
        fsaDocuments: null,
    },
    reminderFormData: {reminders: []},
    ...overrides,
});

describe("dependent wizard: create/edit/review flows", () => {
    const originalCreateObjectURL = URL.createObjectURL;
    const originalRevokeObjectURL = URL.revokeObjectURL;

    beforeEach(() => {
        addNewDependent.mockReset();
        getNewDependentKey.mockReset();
        updateDependent.mockReset();
        uploadFile.mockReset();
        URL.createObjectURL = vi.fn(() => "blob:preview-1");
        URL.revokeObjectURL = vi.fn();
    });

    afterEach(() => {
        act(() => {
            toast.dismiss();
        });
        // Unmount while the URL stubs exist (jsdom has no object-URL support of its own).
        cleanup();
        URL.createObjectURL = originalCreateObjectURL;
        URL.revokeObjectURL = originalRevokeObjectURL;
    });

    test("create retry after Back to reminders preserves the original record key", async () => {
        getNewDependentKey.mockReturnValueOnce("key-1").mockReturnValueOnce("key-2");
        addNewDependent.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
        await renderRoute(<CreateDependentProfileForm user={user} allUsers={allUsers}/>);
        fireEvent.change(screen.getByLabelText(/First Name/), {target: {value: "Robin"}});
        fireEvent.change(screen.getByLabelText(/Last Name/), {target: {value: "Demo"}});
        const birthday = screen.getByLabelText(/Birthday/);
        fireEvent.change(birthday, {target: {value: "May 14, 2018"}});
        fireEvent.blur(birthday);
        fireEvent.mouseDown(screen.getByLabelText(/Sex/));
        fireEvent.mouseDown(await screen.findByRole("option", {name: "Female", exact: true}));
        await clickNext();
        fireEvent.change(screen.getByLabelText(/Emergency Contact Name/), {target: {value: "Alex Demo"}});
        fireEvent.change(screen.getByLabelText(/Emergency Contact Phone/), {target: {value: "+1 (555) 010-1000"}});
        fireEvent.change(screen.getByLabelText(/Emergency Contact Relationship/), {target: {value: "Parent"}});
        await clickNext();
        fireEvent.change(screen.getByLabelText(/School Name/), {target: {value: "Demo School"}});
        fireEvent.change(screen.getByLabelText(/Teacher Name/), {target: {value: "Demo Teacher"}});
        fireEvent.change(screen.getByLabelText(/Grade/), {target: {value: "2"}});
        for (let step = 2; step < 6; step++) {
            await clickNext();
        }
        await clickSubmit();
        await screen.findByText(ERROR_TOAST);
        fireEvent.click(screen.getByRole("button", {name: "Back"}));
        await clickNext();
        await clickSubmit();

        await screen.findByText(DEPENDENTS_PAGE);
        expect(addNewDependent.mock.calls.map((call) => call[2])).toEqual(["key-1", "key-1"]);
        expect(getNewDependentKey).toHaveBeenCalledTimes(1);
    });

    test("create wrapper starts empty at step 0 and Return asks before leaving", async () => {
        await renderRoute(<CreateDependentProfileForm user={user} allUsers={allUsers}/>);

        expect(screen.getByRole("textbox", {name: /First Name/}).value).toBe("");
        expect(screen.getByText("0/6")).toBeTruthy();

        fireEvent.click(screen.getByRole("button", {name: "Return"}));
        fireEvent.click(await screen.findByRole("button", {name: "Confirm"}));

        expect(await screen.findByText(DEPENDENTS_PAGE)).toBeTruthy();
    });

    test("editor prefills the resolved record supplied by its page", async () => {
        await renderRoute(<EditDependentProfileForm user={user} allUsers={allUsers} dependent={dependent}/>);

        expect(screen.getByRole("textbox", {name: /First Name/}).value).toBe("Sam");
        expect(screen.getByRole("textbox", {name: "Phone Number"}).value).toBe("");
    });

    test("edit wrapper prefers an explicit dependent prop (ID route) over router state", async () => {
        const fromRoute = {...dependent, basic: {...dependent.basic, firstName: "Stale"}};
        await renderRoute(
            <EditDependentProfileForm user={user} allUsers={allUsers} dependent={dependent}/>,
            fromRoute
        );

        expect(screen.getByRole("textbox", {name: /First Name/}).value).toBe("Sam");
    });

    test("Back keeps unsaved edits from the current step", async () => {
        await renderEdit();
        await clickNext();

        const contact = screen.getByRole("textbox", {name: /Emergency Contact Name/});
        fireEvent.change(contact, {target: {value: "Taylor Demo"}});
        fireEvent.click(screen.getByRole("button", {name: "Back"}));
        await clickNext();

        expect(screen.getByRole("textbox", {name: /Emergency Contact Name/}).value).toBe("Taylor Demo");
    });

    test("a live update of the same dependent does not erase the draft", async () => {
        const view = await renderEdit();
        await clickNext();
        fireEvent.change(screen.getByRole("textbox", {name: /Emergency Contact Name/}),
            {target: {value: "Taylor Demo"}});
        await clickNext();

        const liveCopy = {...dependent, emergency: {...dependent.emergency, emergencyContactName: "Server Copy"}};
        view.rerender(
            <MemoryRouter initialEntries={["/wizard"]}>
                <ToastContainer/>
                <Routes>
                    <Route path="/wizard"
                        element={<EditDependentProfileForm user={user} allUsers={allUsers} dependent={liveCopy}/>}/>
                </Routes>
            </MemoryRouter>
        );

        fireEvent.click(screen.getByRole("button", {name: "Back"}));
        expect(screen.getByRole("textbox", {name: /Emergency Contact Name/}).value).toBe("Taylor Demo");
    });

    test("edit save writes the stored schema and returns to the list", async () => {
        updateDependent.mockResolvedValue(true);
        await renderEdit();
        await goToReview();
        await clickSubmit();

        expect(await screen.findByText(DEPENDENTS_PAGE)).toBeTruthy();
        expect(updateDependent).toHaveBeenCalledTimes(1);

        const [record, id] = updateDependent.mock.calls[0];
        expect(id).toBe("child-id");
        expect(record).not.toHaveProperty("caretakers");
        expect(record.basic.birthday).toBe(new Date(dependent.basic.birthday).toUTCString());
        expect(record.basic.phoneNumber).toBe("N/A");
        expect(record.education.startTime).toBe("N/A");
        expect(record.generalCare).toMatchObject({allergies: "N/A", currentMedications: "N/A"});
        expect(record.documents).toEqual(dependent.documents);
        expect(record.reminders).toBe("N/A");
    });

    test("a false write shows an error, stays on Review, and can be retried", async () => {
        updateDependent.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
        await renderEdit();
        await goToReview();
        await clickSubmit();

        expect(await screen.findByText(ERROR_TOAST)).toBeTruthy();
        expect(screen.queryByText(DEPENDENTS_PAGE)).toBeNull();

        await clickSubmit();
        expect(await screen.findByText(DEPENDENTS_PAGE)).toBeTruthy();
        expect(updateDependent).toHaveBeenCalledTimes(2);
    });

    test("a rejected write shows an error and can be retried", async () => {
        updateDependent.mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(true);
        await renderEdit();
        await goToReview();
        await clickSubmit();

        expect(await screen.findByText(ERROR_TOAST)).toBeTruthy();
        await clickSubmit();

        expect(await screen.findByText(DEPENDENTS_PAGE)).toBeTruthy();
        expect(updateDependent).toHaveBeenCalledTimes(2);
    });

    test("repeat Submit clicks while saving write only once", async () => {
        const pending = createDeferred();
        updateDependent.mockReturnValue(pending.promise);
        await renderEdit();
        await goToReview();

        const submit = screen.getByRole("button", {name: "Submit"});
        await act(async () => {
            fireEvent.click(submit);
            fireEvent.click(submit);
        });
        await clickSubmit();

        expect(updateDependent).toHaveBeenCalledTimes(1);

        await act(async () => {
            pending.resolve(true);
        });
        expect(await screen.findByText(DEPENDENTS_PAGE)).toBeTruthy();
    });

    test("create save appends to a keyed (RTDB object) owner list", async () => {
        getNewDependentKey.mockReturnValue("new-id");
        addNewDependent.mockResolvedValue(true);
        const keyedUsers = {[owner.id]: {...owner, dependents: {a: "old-id"}}};
        await renderRoute(<ReviewPage {...reviewForms()} prevStep={vi.fn()} user={user}
            allUsers={keyedUsers} oldDocumentsFormData={null} dependentId={null} isEditMode={false}/>);
        await clickSubmit();

        expect(await screen.findByText(DEPENDENTS_PAGE)).toBeTruthy();
        const [record, userUpdate, id, uid] = addNewDependent.mock.calls[0];
        expect(userUpdate).toEqual({dependents: ["old-id", "new-id"]});
        expect([id, uid, record.id, record.creator]).toEqual(["new-id", owner.id, "new-id", owner.id]);
        expect(record.generalCare).toMatchObject({allergies: "Peanuts", currentMedications: "Inhaler"});
        expect(record.basic.profilePic).toBe("N/A");
    });

    test("create save works when the owner has no dependents list yet", async () => {
        getNewDependentKey.mockReturnValue("new-id");
        addNewDependent.mockResolvedValue(true);
        await renderRoute(<ReviewPage {...reviewForms()} prevStep={vi.fn()} user={user}
            allUsers={{}} oldDocumentsFormData={null} dependentId={null} isEditMode={false}/>);
        await clickSubmit();

        expect(await screen.findByText(DEPENDENTS_PAGE)).toBeTruthy();
        expect(addNewDependent.mock.calls[0][1]).toEqual({dependents: ["new-id"]});
    });

    test("create retry after a false write reuses the same new record key", async () => {
        getNewDependentKey.mockReturnValueOnce("key-1").mockReturnValueOnce("key-2");
        addNewDependent.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
        await renderRoute(<ReviewPage {...reviewForms()} prevStep={vi.fn()} user={user}
            allUsers={allUsers} oldDocumentsFormData={null} dependentId={null} isEditMode={false}/>);
        await clickSubmit();
        expect(await screen.findByText(ERROR_TOAST)).toBeTruthy();
        await clickSubmit();

        expect(await screen.findByText(DEPENDENTS_PAGE)).toBeTruthy();
        expect(addNewDependent.mock.calls.map((call) => call[2])).toEqual(["key-1", "key-1"]);
    });

    test("a rejected upload falls back to N/A and still saves", async () => {
        getNewDependentKey.mockReturnValue("new-id");
        addNewDependent.mockResolvedValue(true);
        uploadFile.mockRejectedValue(new Error("storage down"));
        const file = new File(["x"], "shots.pdf", {type: "application/pdf"});
        await renderRoute(<ReviewPage {...reviewForms({documentsFormData: {
            immunizationFile: file, insuranceCard: null, esaDocuments: null, fsaDocuments: null,
        }})} prevStep={vi.fn()} user={user} allUsers={allUsers}
            oldDocumentsFormData={null} dependentId={null} isEditMode={false}/>);
        await clickSubmit();

        expect(await screen.findByText(DEPENDENTS_PAGE)).toBeTruthy();
        expect(addNewDependent.mock.calls[0][0].documents.immunizationFile).toBe("N/A");
    });

    test("edit keeps the previously stored file when a replacement upload fails", async () => {
        updateDependent.mockResolvedValue(true);
        uploadFile.mockResolvedValue([false, ""]);
        const stored = {fileName: "card.png", fileLink: "https://files.example.test/card.png"};
        const oldDocuments = {...dependent.documents, insuranceCard: stored};
        const file = new File(["x"], "new-card.png", {type: "image/png"});
        await renderRoute(<ReviewPage {...reviewForms({documentsFormData: {
            immunizationFile: null, insuranceCard: file, esaDocuments: null, fsaDocuments: null,
        }})} prevStep={vi.fn()} user={user} allUsers={allUsers} oldDocumentsFormData={oldDocuments}
            oldBasicFormData={dependent.basic} dependentId="child-id" isEditMode={true}/>);
        await clickSubmit();

        expect(await screen.findByText(DEPENDENTS_PAGE)).toBeTruthy();
        expect(updateDependent.mock.calls[0][0].documents.insuranceCard).toEqual(stored);
    });

    test("review shows the general-care medications and revokes preview URLs on unmount", async () => {
        const file = new File(["x"], "shots.pdf", {type: "application/pdf"});
        const view = await renderRoute(<ReviewPage {...reviewForms({documentsFormData: {
            immunizationFile: file, insuranceCard: null, esaDocuments: null, fsaDocuments: null,
        }})} prevStep={vi.fn()} user={user} allUsers={allUsers}
            oldDocumentsFormData={null} dependentId={null} isEditMode={false}/>);

        expect(screen.getByText("Inhaler")).toBeTruthy();
        await waitFor(() => {
            // Collapsed accordion panels are hidden from role queries, so find the link by its text.
            expect(screen.getByText("shots.pdf").closest("a").getAttribute("href")).toBe("blob:preview-1");
        });

        view.unmount();
        expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:preview-1");
    });
});
