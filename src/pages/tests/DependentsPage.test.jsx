import React from "react";
import {afterEach, beforeEach, describe, expect, test, vi} from "vitest";
import {act, fireEvent, render, screen, waitFor} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";
import {ToastContainer, toast} from "react-toastify";
import DependentsScreen from "../DependentsPage";
import {PageFixture} from "../../tests/PageFixture";
const DependentsList = (props) => <PageFixture Page={DependentsScreen} {...props}/>;
import {addNewClient} from "../../services/firebase/sharing";
import {deleteDependent, updateDependent} from "../../services/firebase/dependents";
import {updateUser} from "../../services/firebase/accounts";
import {caretaker, dependent, owner} from "../../tests/fixtures";

vi.mock("../../services/firebase/auth", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/accounts", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/dependents", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/sharing", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/storage", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../hooks/useAuthState", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../hooks/useDbData", async () => (await import("../../tests/firebaseMock")).firebaseMock);

const otherChildLink = {id: "other-child", permissions: ["emergency"]};

const renderList = ({caretakerRecord = caretaker, dependentRecord = dependent} = {}) => {
    const allUsers = {[owner.id]: owner, [caretaker.id]: caretakerRecord};
    const allDependents = {[dependent.id]: dependentRecord};

    render(
        <MemoryRouter>
            <ToastContainer/>
            <DependentsList user={{uid: owner.id}} allUsers={allUsers}
                allDependents={allDependents} emailToIDMapping={{}}/>
        </MemoryRouter>
    );
};

// ToastContainer registers itself after mount; let that settle before toasts fire.
const settleToasts = () => act(() => new Promise((resolve) => setTimeout(resolve, 0)));

const openDeleteConfirm = () => {
    fireEvent.click(screen.getByRole("button", {name: "Delete Sam Demo"}));
};

const confirmDelete = () => {
    fireEvent.click(screen.getByRole("button", {name: "Confirm"}));
};

const callFor = (uid) => updateUser.mock.calls.find(([, id]) => id === uid);

beforeEach(() => {
    vi.clearAllMocks();
    updateUser.mockResolvedValue(true);
    deleteDependent.mockResolvedValue(true);
    updateDependent.mockResolvedValue(true);
    addNewClient.mockResolvedValue(true);
});

afterEach(() => {
    toast.dismiss();
});

describe("deleting a dependent", () => {
    test("supports keyed-object owned-child links from Firebase", () => {
        render(
            <MemoryRouter>
                <DependentsList user={{uid: owner.id}}
                    allUsers={{[owner.id]: {...owner, dependents: {0: dependent.id, 3: "deleted-id"}}}}
                    allDependents={{[dependent.id]: dependent}} emailToIDMapping={{}}/>
            </MemoryRouter>
        );

        expect(screen.getByText("Sam Demo")).toBeDefined();
    });

    test("keeps rendering valid children when another owned-child link is stale", () => {
        render(
            <MemoryRouter>
                <DependentsList user={{uid: owner.id}}
                    allUsers={{[owner.id]: {...owner, dependents: [dependent.id, "deleted-id"]}}}
                    allDependents={{[dependent.id]: dependent}} emailToIDMapping={{}}/>
            </MemoryRouter>
        );

        expect(screen.getByText("Sam Demo")).toBeDefined();
        expect(screen.queryByText(/Something went wrong/i)).toBeNull();
    });

    test("removes the child from caretaker clients and in-care list, keeping other children", async () => {
        renderList({caretakerRecord: {
            ...caretaker,
            clients: [...caretaker.clients, otherChildLink],
            currentlyInCare: [dependent.id, "other-child"],
        }});
        await settleToasts();
        openDeleteConfirm();
        confirmDelete();

        expect(await screen.findByText("Successfully deleted dependent!")).toBeDefined();
        expect(callFor(caretaker.id)[0]).toEqual(expect.objectContaining({
            clients: [otherChildLink],
            currentlyInCare: ["other-child"],
        }));
        expect(callFor(owner.id)[0]).toEqual(expect.objectContaining({dependents: []}));
        expect(deleteDependent).toHaveBeenCalledWith(dependent.id);
    });

    test("handles a caretaker with no in-care list", async () => {
        renderList();
        await settleToasts();
        openDeleteConfirm();
        confirmDelete();

        expect(await screen.findByText("Successfully deleted dependent!")).toBeDefined();
        expect(callFor(caretaker.id)[0]).toEqual(expect.objectContaining({
            clients: [],
            currentlyInCare: [],
        }));
    });

    test("skips a caretaker link whose user record is missing", async () => {
        renderList({dependentRecord: {
            ...dependent,
            caretakers: [...dependent.caretakers, {id: "ghost-id", permissions: []}],
        }});
        await settleToasts();
        openDeleteConfirm();
        confirmDelete();

        expect(await screen.findByText("Successfully deleted dependent!")).toBeDefined();
        expect(callFor("ghost-id")).toBeUndefined();
    });

    test("stops after a caretaker write returns false", async () => {
        updateUser.mockResolvedValue(false);
        renderList();
        await settleToasts();
        openDeleteConfirm();
        confirmDelete();

        expect(await screen.findByText(/Something went wrong/i)).toBeDefined();
        expect(updateUser).toHaveBeenCalledTimes(1);
        expect(deleteDependent).not.toHaveBeenCalled();
        expect(screen.queryByText("Successfully deleted dependent!")).toBeNull();
    });

    test("stops and allows retry after a write rejects", async () => {
        updateUser.mockRejectedValue(new Error("Offline"));
        renderList();
        await settleToasts();
        openDeleteConfirm();
        confirmDelete();

        expect(await screen.findByText(/Something went wrong/i)).toBeDefined();
        expect(updateUser).toHaveBeenCalledTimes(1);
        expect(deleteDependent).not.toHaveBeenCalled();
        expect(screen.getByRole("button", {name: "Confirm"}).disabled).toBe(false);
    });

    test("does not unlink the owner's child when the child-record delete fails", async () => {
        deleteDependent.mockResolvedValue(false);
        renderList();
        await settleToasts();
        openDeleteConfirm();
        confirmDelete();

        expect(await screen.findByText(/Something went wrong/i)).toBeDefined();
        expect(callFor(owner.id)).toBeUndefined();
    });

    test("releases confirmation after an unexpected record-processing error", async () => {
        renderList({caretakerRecord: {...caretaker, clients: "corrupt-list"}});
        await settleToasts();
        openDeleteConfirm();
        confirmDelete();

        expect(await screen.findByText(/Something went wrong/i)).toBeDefined();
        expect(screen.getByRole("button", {name: "Confirm"}).disabled).toBe(false);
        expect(screen.getByRole("button", {name: "Cancel"}).disabled).toBe(false);
        expect(deleteDependent).not.toHaveBeenCalled();
    });

    test("does not show success when the dependent record delete fails", async () => {
        deleteDependent.mockResolvedValue(false);
        renderList();
        await settleToasts();
        openDeleteConfirm();
        confirmDelete();

        expect(await screen.findByText(/Something went wrong/i)).toBeDefined();
        expect(screen.queryByText("Successfully deleted dependent!")).toBeNull();
    });

    test("ignores repeat confirmation while a delete is pending", async () => {
        updateUser.mockReturnValue(new Promise(() => {}));
        renderList();
        await settleToasts();
        openDeleteConfirm();
        confirmDelete();
        await waitFor(() => expect(updateUser).toHaveBeenCalledTimes(1));

        const confirm = screen.getByRole("button", {name: "Confirm"});
        fireEvent.click(confirm);

        expect(confirm.disabled).toBe(true);
        expect(screen.getByRole("button", {name: "Cancel"}).disabled).toBe(true);
        expect(updateUser).toHaveBeenCalledTimes(1);
    });
});

describe("dependents list live updates", () => {
    const tree = (allUsers, allDependents) => (
        <MemoryRouter>
            <DependentsList user={{uid: owner.id}} allUsers={allUsers}
                allDependents={allDependents} emailToIDMapping={{}}/>
        </MemoryRouter>
    );

    test("shows a child once the dependents table arrives", () => {
        const view = render(tree({[owner.id]: owner}, undefined));
        expect(screen.getByRole("status")).toBeDefined();

        view.rerender(tree({[owner.id]: owner}, {[dependent.id]: dependent}));

        expect(screen.getByText("Sam Demo")).toBeDefined();
    });

    test("drops a child whose record was deleted in a later update", () => {
        const view = render(tree({[owner.id]: owner}, {[dependent.id]: dependent}));
        expect(screen.getByText("Sam Demo")).toBeDefined();

        view.rerender(tree({[owner.id]: owner}, {}));

        expect(screen.queryByText("Sam Demo")).toBeNull();
        expect(screen.getByText("No dependent...")).toBeDefined();
    });

    test("follows the owner's newest child links", () => {
        const view = render(tree({[owner.id]: {...owner, dependents: []}}, {[dependent.id]: dependent}));
        expect(screen.getByText("No dependent...")).toBeDefined();

        view.rerender(tree({[owner.id]: owner}, {[dependent.id]: dependent}));

        expect(screen.getByText("Sam Demo")).toBeDefined();
    });
});

describe("deleting with Firebase list shapes", () => {
    const renderWith = ({ownerRecord = owner, caretakerRecord = caretaker, dependentRecord = dependent} = {}) => {
        const props = {
            user: {uid: owner.id},
            allUsers: {[owner.id]: ownerRecord, [caretaker.id]: caretakerRecord},
            allDependents: {[dependent.id]: dependentRecord},
            emailToIDMapping: {},
        };
        const view = render(
            <MemoryRouter>
                <ToastContainer/>
                <DependentsList {...props}/>
            </MemoryRouter>
        );
        return {view, props};
    };

    test("cleans keyed caretaker, client, in-care and owner lists with field-only patches", async () => {
        renderWith({
            ownerRecord: {...owner, dependents: {0: dependent.id, 4: "other-child"}},
            caretakerRecord: {...caretaker,
                clients: {1: caretaker.clients[0], 5: otherChildLink},
                currentlyInCare: {2: dependent.id, 6: "other-child"},
            },
            dependentRecord: {...dependent, caretakers: {3: dependent.caretakers[0]}},
        });
        await settleToasts();
        openDeleteConfirm();
        confirmDelete();

        expect(await screen.findByText("Successfully deleted dependent!")).toBeDefined();
        expect(callFor(caretaker.id)[0]).toEqual({clients: [otherChildLink], currentlyInCare: ["other-child"]});
        expect(deleteDependent).toHaveBeenCalledWith(dependent.id);
        expect(callFor(owner.id)[0]).toEqual({dependents: ["other-child"]});
    });

    test("handles a dependent with no caretakers and an owner with array links", async () => {
        renderWith({
            ownerRecord: {...owner, dependents: [dependent.id, "other-child"]},
            dependentRecord: {...dependent, caretakers: undefined},
        });
        await settleToasts();
        openDeleteConfirm();
        confirmDelete();

        expect(await screen.findByText("Successfully deleted dependent!")).toBeDefined();
        expect(updateUser).toHaveBeenCalledTimes(1);
        expect(callFor(owner.id)[0]).toEqual({dependents: ["other-child"]});
    });

    test.each([
        ["caretaker in-care list", {caretakerRecord: {...caretaker, currentlyInCare: "corrupt-list"}}],
        ["dependent caretakers", {dependentRecord: {...dependent, caretakers: "corrupt-list"}}],
    ])("fails before any write when the %s is not a list", async (label, records) => {
        renderWith(records);
        await settleToasts();
        openDeleteConfirm();
        confirmDelete();

        expect(await screen.findByText(/Something went wrong/i)).toBeDefined();
        expect(updateUser).not.toHaveBeenCalled();
        expect(deleteDependent).not.toHaveBeenCalled();
        expect(screen.getByRole("button", {name: "Confirm"}).disabled).toBe(false);
    });

    test("does not write anything when the record disappears while the confirmation is open", async () => {
        const sibling = {...dependent, id: "other-child", basic: {...dependent.basic, firstName: "Kim"}, caretakers: []};
        const {view, props} = renderWith({ownerRecord: {...owner, dependents: [dependent.id, "other-child"]}});
        const withSibling = {...props.allDependents, "other-child": sibling};
        view.rerender(
            <MemoryRouter>
                <ToastContainer/>
                <DependentsList {...props} allDependents={withSibling}/>
            </MemoryRouter>
        );
        await settleToasts();
        openDeleteConfirm();
        view.rerender(
            <MemoryRouter>
                <ToastContainer/>
                <DependentsList {...props} allDependents={{"other-child": sibling}}/>
            </MemoryRouter>
        );
        fireEvent.click(screen.getByRole("button", {name: "Confirm"}));
        await settleToasts();

        expect(updateUser).not.toHaveBeenCalled();
        expect(deleteDependent).not.toHaveBeenCalled();
        expect(screen.queryByText("Successfully deleted dependent!")).toBeNull();
    });
});
