import React from "react";
import {describe, expect, test, vi} from "vitest";
import {render, screen} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";
import ClientsScreen from "../ClientsPage";
import {PageFixture} from "../../tests/PageFixture";
const ClientsList = (props) => <PageFixture Page={ClientsScreen} {...props}/>;
import {caretaker, dependent, owner} from "../../tests/fixtures";

vi.mock("../../services/firebase/auth", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/accounts", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/dependents", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/sharing", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/storage", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../hooks/useAuthState", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../hooks/useDbData", async () => (await import("../../tests/firebaseMock")).firebaseMock);

const renderClients = (record, records = {[dependent.id]: dependent}) => {
    render(
        <MemoryRouter>
            <ClientsList user={{uid: caretaker.id}}
                allUsers={{[owner.id]: owner, [caretaker.id]: record}}
                allDependents={records}/>
        </MemoryRouter>
    );
};

describe("caretaker list snapshots", () => {
    test("keeps valid clients visible when another child was deleted", () => {
        renderClients({...caretaker, clients: [
            ...caretaker.clients, {id: "deleted-child", permissions: ["emergency"]},
        ]});

        expect(screen.getByRole("link", {name: "Sam Demo"})).toBeDefined();
    });

    test("shows an empty state when all client links are stale", () => {
        renderClients(caretaker, {});

        expect(screen.getByText("No client...")).toBeDefined();
        expect(screen.queryByRole("button", {name: "Pick Up"})).toBeNull();
    });

    test("accepts keyed-object client and in-care links from Firebase", () => {
        renderClients({...caretaker,
            clients: {3: caretaker.clients[0]},
            currentlyInCare: {3: dependent.id},
        });

        expect(screen.getByRole("button", {name: "Drop Off"})).toBeDefined();
    });
});

describe("caretaker list live updates", () => {
    const tree = (records) => (
        <MemoryRouter>
            <ClientsList user={{uid: caretaker.id}}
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
        expect(screen.getByText("No client...")).toBeDefined();
    });
});

describe("caretaker list with malformed records", () => {
    test("skips a client record without a named basic section instead of crashing", () => {
        renderClients(caretaker, {[dependent.id]: {id: dependent.id, creator: owner.id, basic: {}}});

        expect(screen.getByText("No client...")).toBeDefined();
    });

    test("keeps a named client record that is missing optional sections", () => {
        renderClients(caretaker,
            {[dependent.id]: {id: dependent.id, creator: owner.id, basic: {firstName: "Sam", lastName: "Demo"}}});

        expect(screen.getByRole("link", {name: "Sam Demo"})).toBeDefined();
    });
});
