import React from "react";
import {afterEach, beforeEach, describe, expect, test, vi} from "vitest";
import {act, fireEvent, render, screen, waitFor} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";
import {ToastContainer, toast} from "react-toastify";
import DependentsScreen from "../DependentsPage";
import {PageFixture} from "../../tests/PageFixture";
const DependentsList = (props) => <PageFixture Page={DependentsScreen} {...props}/>;
import {deleteDependent} from "../../services/firebase/dependents";
import {caretaker, dependent, owner} from "../../tests/fixtures";

vi.mock("../../services/firebase/auth", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/accounts", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/dependents", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/sharing", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/notifications", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/storage", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../hooks/useDbData", async () => (await import("../../tests/firebaseMock")).firebaseMock);

const renderList = () => {
    const allUsers = {[owner.id]: owner, [caretaker.id]: caretaker};
    const allDependents = {[dependent.id]: dependent};

    render(
        <MemoryRouter>
            <ToastContainer/>
            <DependentsList user={{uid: owner.id}} allUsers={allUsers}
                allDependents={allDependents}/>
        </MemoryRouter>
    );
};

// ToastContainer registers itself after mount; let that settle before toasts fire.
const settleToasts = () => act(() => new Promise((resolve) => setTimeout(resolve, 0)));

const openDeleteConfirm = () => {
    fireEvent.click(screen.getByRole("button", {name: "Delete Sam Demo"}));
};

const confirmDelete = () => {
    fireEvent.click(screen.getByRole("button", {name: "Delete"}));
};

beforeEach(() => {
    vi.clearAllMocks();
    deleteDependent.mockResolvedValue(true);
});

afterEach(() => {
    toast.dismiss();
});

describe("deleting a dependent", () => {
    test("keeps rendering valid children when another owned-child link is stale", () => {
        render(
            <MemoryRouter>
                <DependentsList user={{uid: owner.id}}
                    allUsers={{[owner.id]: {...owner, dependents: {[dependent.id]: true, "deleted-id": true}}}}
                    allDependents={{[dependent.id]: dependent}}/>
            </MemoryRouter>
        );

        expect(screen.getByText("Sam Demo")).toBeDefined();
        expect(screen.queryByText(/Something went wrong/i)).toBeNull();
    });

    test("deletes the child and confirms it", async () => {
        renderList();
        await settleToasts();
        openDeleteConfirm();
        confirmDelete();

        expect(await screen.findByText("Profile deleted")).toBeDefined();
        expect(deleteDependent).toHaveBeenCalledWith(dependent);
    });

    test("shows an error and allows retry when the delete fails", async () => {
        deleteDependent.mockResolvedValue(false);
        renderList();
        await settleToasts();
        openDeleteConfirm();
        confirmDelete();

        expect(await screen.findByText(/Something went wrong/i)).toBeDefined();
        expect(screen.queryByText("Profile deleted")).toBeNull();
        expect(screen.getByRole("button", {name: "Delete"}).disabled).toBe(false);
    });

    test("ignores repeat confirmation while a delete is pending", async () => {
        deleteDependent.mockReturnValue(new Promise(() => {}));
        renderList();
        await settleToasts();
        openDeleteConfirm();
        confirmDelete();
        await waitFor(() => expect(deleteDependent).toHaveBeenCalledTimes(1));

        const confirm = screen.getByRole("button", {name: "Delete"});
        fireEvent.click(confirm);

        expect(confirm.disabled).toBe(true);
        expect(screen.getByRole("button", {name: "Cancel"}).disabled).toBe(true);
        expect(deleteDependent).toHaveBeenCalledTimes(1);
    });

    test("closes the confirmation without writing when the record disappears", async () => {
        const sibling = {...dependent, id: "other-child", basic: {...dependent.basic, firstName: "Kim"}};
        const allUsers = {[owner.id]: {...owner, dependents: {[dependent.id]: true, "other-child": true}}};
        const tree = (allDependents) => (
            <MemoryRouter>
                <ToastContainer/>
                <DependentsList user={{uid: owner.id}} allUsers={allUsers} allDependents={allDependents}/>
            </MemoryRouter>
        );
        const view = render(tree({[dependent.id]: dependent, "other-child": sibling}));
        await settleToasts();
        openDeleteConfirm();
        view.rerender(tree({"other-child": sibling}));
        await waitFor(() => expect(screen.queryByRole("button", {name: "Delete"})).toBeNull());

        expect(deleteDependent).not.toHaveBeenCalled();
        expect(screen.queryByText("Profile deleted")).toBeNull();
    });
});

describe("dependents list live updates", () => {
    const tree = (allUsers, allDependents) => (
        <MemoryRouter>
            <DependentsList user={{uid: owner.id}} allUsers={allUsers}
                allDependents={allDependents}/>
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
        expect(screen.getByText("No children yet")).toBeDefined();
    });

    test("follows the owner's newest child links", () => {
        const view = render(tree({[owner.id]: {...owner, dependents: undefined}}, {[dependent.id]: dependent}));
        expect(screen.getByText("No children yet")).toBeDefined();

        view.rerender(tree({[owner.id]: owner}, {[dependent.id]: dependent}));

        expect(screen.getByText("Sam Demo")).toBeDefined();
    });
});
