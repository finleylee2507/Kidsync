import React from "react";
import {describe, expect, test, vi} from "vitest";
import {render, screen} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";
import HomeScreen from "../HomePage";
import {PageFixture} from "../../tests/PageFixture";
const HomePage = (props) => <PageFixture Page={HomeScreen} {...props}/>;
import {caretaker, dependent, owner} from "../../tests/fixtures";

vi.mock("../../services/firebase/auth", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/accounts", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/dependents", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/sharing", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/storage", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../hooks/useAuthState", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../hooks/useDbData", async () => (await import("../../tests/firebaseMock")).firebaseMock);

const renderHome = (user, allUsers, allDependents) => {
    render(
        <MemoryRouter>
            <HomePage user={user} allUsers={allUsers} allDependents={allDependents}/>
        </MemoryRouter>
    );
};

describe("home page with stale links", () => {
    test("skips an owned child whose record is missing", () => {
        renderHome({uid: owner.id},
            {[owner.id]: {...owner, dependents: [dependent.id, "deleted-child"]}},
            {[dependent.id]: dependent});

        expect(screen.getAllByText("Sam Demo").length).toBe(1);
    });

    test("skips an in-care child whose record is missing", () => {
        renderHome({uid: caretaker.id},
            {
                [owner.id]: owner,
                [caretaker.id]: {...caretaker, currentlyInCare: ["deleted-child", dependent.id]},
            },
            {[dependent.id]: dependent});

        expect(screen.getAllByText("Sam Demo").length).toBe(1);
    });

    test("skips an in-care child with no matching client link", () => {
        renderHome({uid: caretaker.id},
            {[owner.id]: owner, [caretaker.id]: {...caretaker, clients: [], currentlyInCare: [dependent.id]}},
            {[dependent.id]: dependent});

        expect(screen.queryByText("Sam Demo")).toBeNull();
    });

    test("supports Firebase's keyed-object form of owned-child links", () => {
        renderHome({uid: owner.id},
            {[owner.id]: {...owner, dependents: {0: dependent.id, 3: "deleted-child"}}},
            {[dependent.id]: dependent});

        expect(screen.getAllByText("Sam Demo").length).toBe(1);
    });

    test("supports Firebase's keyed-object form of care and client links", () => {
        renderHome({uid: caretaker.id},
            {
                [owner.id]: owner,
                [caretaker.id]: {...caretaker,
                    clients: {3: caretaker.clients[0]},
                    currentlyInCare: {3: dependent.id, 9: "deleted-child"},
                },
            },
            {[dependent.id]: dependent});

        expect(screen.getAllByText("Sam Demo").length).toBe(1);
    });

    test("renders empty states when the user record is missing", () => {
        renderHome({uid: "unknown-id"}, {[owner.id]: owner}, {[dependent.id]: dependent});

        expect(screen.getByText("You have no dependent...")).toBeDefined();
        expect(screen.getByText("You have no one in your care...")).toBeDefined();
    });
});

// Live table updates: the page must follow the newest props, not a copied snapshot.
describe("home page live updates", () => {
    const tree = (allDependents) => (
        <MemoryRouter>
            <HomePage user={{uid: owner.id}} allUsers={{[owner.id]: owner}} allDependents={allDependents}/>
        </MemoryRouter>
    );

    test("shows cards once the dependents table arrives", () => {
        const view = render(tree(undefined));
        expect(screen.getByRole("status")).toBeDefined();

        view.rerender(tree({[dependent.id]: dependent}));

        expect(screen.getAllByText("Sam Demo").length).toBe(1);
    });

    test("drops a card when its record is deleted in a later update", () => {
        const view = render(tree({[dependent.id]: dependent}));
        expect(screen.getAllByText("Sam Demo").length).toBe(1);

        view.rerender(tree({}));

        expect(screen.queryByText("Sam Demo")).toBeNull();
        expect(screen.getByText("You have no dependent...")).toBeDefined();
    });

    test("shows empty states when the dependents table becomes empty (null)", () => {
        const view = render(tree({[dependent.id]: dependent}));

        view.rerender(tree(null));

        expect(screen.queryByText("Sam Demo")).toBeNull();
        expect(screen.getByText("You have no dependent...")).toBeDefined();
    });
});

describe("home page with malformed records", () => {
    const unnamed = {id: dependent.id, creator: owner.id};

    test("skips an owned record without a named basic section instead of crashing", () => {
        renderHome({uid: owner.id}, {[owner.id]: owner}, {[dependent.id]: unnamed});

        expect(screen.getByText("You have no dependent...")).toBeDefined();
    });

    test("skips an in-care record without a named basic section instead of crashing", () => {
        renderHome({uid: caretaker.id},
            {[owner.id]: owner, [caretaker.id]: {...caretaker, currentlyInCare: [dependent.id]}},
            {[dependent.id]: unnamed});

        expect(screen.getByText("You have no one in your care...")).toBeDefined();
    });

    test("keeps showing a named record that is missing optional sections", () => {
        renderHome({uid: owner.id}, {[owner.id]: owner},
            {[dependent.id]: {id: dependent.id, creator: owner.id, basic: {firstName: "Sam", lastName: "Demo"}}});

        expect(screen.getByText("Sam Demo")).toBeDefined();
    });
});
