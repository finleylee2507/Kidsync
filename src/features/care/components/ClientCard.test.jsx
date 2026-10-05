import React from "react";
import {afterEach, describe, expect, test, vi} from "vitest";
import {fireEvent, render, screen} from "@testing-library/react";
import {MemoryRouter, Route, Routes, useParams, useSearchParams} from "react-router-dom";
import ClientCard from "./ClientCard";
import {useAuthState} from "../../../hooks/useAuthState";
import {caretaker, dependent, owner} from "../../../test/fixtures";

vi.mock("../../../services/firebase/auth", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/accounts", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/dependents", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/sharing", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/storage", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../hooks/useAuthState", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../hooks/useDbData", async () => (await import("../../../test/firebaseMock")).firebaseMock);

const originalFetch = globalThis.fetch;

afterEach(() => {
    globalThis.fetch = originalFetch;
});

describe("caretaker emergency information", () => {
    test("renders the emergency action without invalid inline styles", () => {
        const errors = [];
        const report = vi.spyOn(console, "error").mockImplementation((...args) => {
            errors.push(args.map(String).join(" "));
        });
        useAuthState.mockReturnValue({uid: caretaker.id});
        try {
            render(
                <MemoryRouter>
                    <ClientCard client={dependent} creator={owner} currentUser={caretaker}
                        permissions={["emergency"]} isOnHomePage={false} href="/clients/child-id" emergencyHref="/clients/child-id?view=emergency" />
                </MemoryRouter>
            );
            expect(errors.filter((message) => message.includes("Unsupported style property")))
                .toHaveLength(0);
        } finally {
            report.mockRestore();
        }
    });

    test("opens emergency details without sending a text", async () => {
        // The legacy SMS code performs fetch; this boundary must not be called.
        const network = vi.fn().mockResolvedValue({ok: true, json: async () => ({})});
        vi.stubGlobal("fetch", network);
        useAuthState.mockReturnValue({uid: caretaker.id});

        render(
            <MemoryRouter initialEntries={["/clients"]}>
                <Routes>
                    <Route path="/clients" element={
                        <ClientCard client={dependent} creator={owner} currentUser={caretaker}
                            permissions={["emergency"]} isOnHomePage={false} href="/clients/child-id" emergencyHref="/clients/child-id?view=emergency" />
                    }/>
                    <Route path="/clients/:dependentId" element={<InformationPage/>}/>
                </Routes>
            </MemoryRouter>
        );

        fireEvent.click(screen.getByRole("button", {name: "Emergency info"}));

        expect(await screen.findByRole("heading", {name: "Emergency details: Sam"})).toBeDefined();
        expect(network.mock.calls.length).toBe(0);
    });
});

// The route carries only identity and the requested view, never permissions.
const InformationPage = () => {
    const {dependentId} = useParams();
    const [search] = useSearchParams();
    const section = search.get("view") === "emergency" ? "Emergency" : "General";
    const name = dependentId === "child-id" ? "Sam" : "Unknown";

    return <h1>{`${section} details: ${name}`}</h1>;
};

const renderClientRoutes = () => {
    useAuthState.mockReturnValue({uid: caretaker.id});

    render(
        <MemoryRouter initialEntries={["/clients"]}>
            <Routes>
                <Route path="/clients" element={
                    <ClientCard client={dependent} creator={owner} currentUser={caretaker}
                        permissions={["emergency"]} isOnHomePage={false} href="/clients/child-id" emergencyHref="/clients/child-id?view=emergency" />
                }/>
                <Route path="/clients/:dependentId" element={<InformationPage/>}/>
            </Routes>
        </MemoryRouter>
    );
};

describe("opening a client's information", () => {
    test("the client's name is a link to their information", async () => {
        renderClientRoutes();
        const nameLink = screen.getByRole("link", {name: "Sam Demo"});

        expect(nameLink.getAttribute("href")).toBe("/clients/child-id");

        fireEvent.click(nameLink);

        expect(await screen.findByRole("heading", {name: "General details: Sam"})).toBeDefined();
    });

    test("clicking elsewhere on the card still opens their information", async () => {
        renderClientRoutes();

        fireEvent.click(screen.getByText(/years old/));

        expect(await screen.findByRole("heading", {name: "General details: Sam"})).toBeDefined();
    });
});
