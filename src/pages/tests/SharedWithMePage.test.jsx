import React from "react";
import {describe, expect, test, vi} from "vitest";
import {render, screen} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";
import SharedWithMePage from "../SharedWithMePage";
import {PageFixture} from "../../tests/PageFixture";
const TestPage = (props) => <PageFixture Page={SharedWithMePage} {...props}/>;
import {caretaker, dependent, owner} from "../../tests/fixtures";

vi.mock("../../services/firebase/auth", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/accounts", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/dependents", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/sharing", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/notifications", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/storage", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../hooks/useDbData", async () => (await import("../../tests/firebaseMock")).firebaseMock);

const renderClients = (record, records = {[dependent.id]: dependent}) => {
    render(
        <MemoryRouter>
            <TestPage user={{uid: caretaker.id}}
                allUsers={{[owner.id]: owner, [caretaker.id]: record}}
                allDependents={records}/>
        </MemoryRouter>
    );
};

describe("caretaker list snapshots", () => {
    test("keeps valid clients visible when another child was deleted", () => {
        renderClients({...caretaker, clients: {
            ...caretaker.clients, "deleted-child": caretaker.clients["child-id"],
        }});

        expect(screen.getByRole("link", {name: "Sam Demo"})).toBeDefined();
    });

    test("shows an empty state when all client links are stale", () => {
        renderClients(caretaker, {});

        expect(screen.getByText("Nothing shared with you yet")).toBeDefined();
        expect(screen.queryByRole("button", {name: "Pick Up"})).toBeNull();
    });

    test("offers Drop Off for a child who is in care", () => {
        renderClients({...caretaker, currentlyInCare: {[dependent.id]: true}});

        expect(screen.getByRole("button", {name: "Drop Off"})).toBeDefined();
    });
});

describe("a child's age", () => {
    test("is hidden when Basic is not shared", () => {
        renderClients(caretaker);
        expect(screen.queryByText(/years old/)).toBeNull();
    });
});

describe("caretaker list live updates", () => {
    const tree = (records) => (
        <MemoryRouter>
            <TestPage user={{uid: caretaker.id}}
                allUsers={{[owner.id]: owner, [caretaker.id]: caretaker}}
                allDependents={records}/>
        </MemoryRouter>
    );

    test("shows clients once the dependents table arrives", () => {
        const view = render(tree(undefined));
        expect(screen.getByRole("status")).toBeDefined();

        view.rerender(tree({[dependent.id]: dependent}));

        expect(screen.getByRole("link", {name: "Sam Demo"})).toBeDefined();
    });

    test("returns to the empty state when the client record is deleted", () => {
        const view = render(tree({[dependent.id]: dependent}));

        view.rerender(tree({}));

        expect(screen.queryByRole("link", {name: "Sam Demo"})).toBeNull();
        expect(screen.getByText("Nothing shared with you yet")).toBeDefined();
    });
});
