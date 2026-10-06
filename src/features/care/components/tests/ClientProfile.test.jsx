import React from "react";
import {describe, expect, test} from "vitest";
import {fireEvent, render, screen} from "@testing-library/react";
import {MemoryRouter, Route, Routes} from "react-router-dom";
import ClientProfile from "../ClientProfile";
import {NavigationFixture} from "../../../../tests/NavigationFixture";
const ViewInformation = (props) => <NavigationFixture renderPage={(navigate) =>
    <ClientProfile {...props} onBack={() => navigate("/clients")}/>}/>;
import {dependent} from "../../../../tests/fixtures";

const renderInformation = (permissions, showEmergency) => {
    render(
        <MemoryRouter initialEntries={[{pathname: "/view-information", state: {
            client: dependent, permissions, showEmergency,
        }}]}>
            <ViewInformation client={dependent} permissions={permissions} showEmergency={showEmergency}/>
        </MemoryRouter>
    );
};

describe("emergency-information navigation", () => {
    test("explains missing permissions without exposing any sections", () => {
        renderInformation(undefined, false);

        expect(screen.getByRole("status").textContent).toMatch(/no profile information/i);
        expect(screen.queryByRole("button", {name: "Basic Information"})).toBeNull();
        expect(screen.queryByRole("button", {name: "Emergency Information"})).toBeNull();
    });

    test("guides emergency-only access back to the explicit emergency action", () => {
        renderInformation(["emergency"], false);

        expect(screen.getByRole("status").textContent).toMatch(/Emergency info/);
        expect(screen.queryByRole("button", {name: "Emergency Information"})).toBeNull();
    });

    test("opens emergency information immediately after the emergency action", () => {
        renderInformation(["basic", "emergency"], true);

        expect(screen.getByRole("button", {name: "Emergency Information"})
            .getAttribute("aria-expanded")).toBe("true");
        expect(screen.getByText("Alex Demo")).toBeDefined();
    });

    test("does not reveal emergency information on normal profile navigation", () => {
        renderInformation(["basic", "emergency"], false);

        expect(screen.queryByRole("button", {name: "Emergency Information"})).toBeNull();
        expect(screen.getByRole("button", {name: "Basic Information"})).toBeDefined();
    });

    test("does not render the emergency section without its permission", () => {
        renderInformation(["basic"], true);

        expect(screen.queryByRole("button", {name: "Emergency Information"})).toBeNull();
    });
});

const renderWithProps = (props, state = null) => {
    const ui = (nextProps) => (
        <MemoryRouter initialEntries={[{pathname: "/view-information", state}]}>
            <Routes>
                <Route path="/view-information" element={<ViewInformation {...nextProps}/>}/>
                <Route path="/clients" element={<p>Clients page</p>}/>
            </Routes>
        </MemoryRouter>
    );
    const result = render(ui(props));

    return {rerender: (nextProps) => result.rerender(ui(nextProps))};
};

const restrictedText = "You do not have access to this information.";

describe("caretaker information with explicit props", () => {
    test("uses explicit client and permissions instead of router state", () => {
        const explicitClient = {...dependent, basic: {...dependent.basic, firstName: "Robin"}};
        renderWithProps(
            {client: explicitClient, permissions: ["basic"], showEmergency: false},
            {client: dependent, permissions: [], showEmergency: false},
        );

        expect(screen.queryByRole("status")).toBeNull();
        fireEvent.click(screen.getByRole("button", {name: "Basic Information"}));
        expect(screen.getByText("Robin Demo")).toBeDefined();
    });

    test("treats an explicit client without permissions as no access", () => {
        renderWithProps({client: dependent}, {client: dependent, permissions: ["basic"], showEmergency: false});

        expect(screen.getByRole("status").textContent).toMatch(/no profile information/i);
        expect(screen.queryByRole("button", {name: "Basic Information"})).toBeNull();
    });

    test("follows changing current permissions, including revocation", () => {
        const {rerender} = renderWithProps({client: dependent, permissions: ["basic", "education"]});

        expect(screen.queryByRole("status")).toBeNull();
        expect(screen.getAllByText(restrictedText)).toHaveLength(3);

        rerender({client: dependent, permissions: ["basic"]});
        expect(screen.getAllByText(restrictedText)).toHaveLength(4);

        rerender({client: dependent, permissions: []});
        expect(screen.getByRole("status").textContent).toMatch(/no profile information/i);
        expect(screen.queryByRole("button", {name: "Basic Information"})).toBeNull();
    });

    test("shows only the emergency section for an emergency-only grant", () => {
        renderWithProps({client: dependent, permissions: ["emergency"], showEmergency: true});

        expect(screen.getByRole("button", {name: "Emergency Information"})
            .getAttribute("aria-expanded")).toBe("true");
        expect(screen.getByText("Emergency Contact Name")).toBeDefined();
        expect(screen.getAllByText(restrictedText)).toHaveLength(5);
    });

    test("shows section labels, document links and reminders for granted sections", async () => {
        const sharedClient = {
            ...dependent,
            documents: {...dependent.documents, insuranceCard: {fileName: "card.png", fileLink: "https://files.example.test/card.png"}},
            reminders: [{taskName: "Snack", time: "14:15", schedule: {scheduleType: "recurring", weekdays: ["Fri"]}}],
        };
        renderWithProps({client: sharedClient, permissions: ["documents", "reminders"]});

        fireEvent.click(screen.getByRole("button", {name: "Documents"}));
        expect((await screen.findByRole("link", {name: "card.png"})).getAttribute("href"))
            .toBe("https://files.example.test/card.png");
        expect(screen.getAllByText("Not uploaded")).toHaveLength(3);

        fireEvent.click(screen.getByRole("button", {name: "Reminders for Caretakers"}));
        expect(screen.getByText("Snack")).toBeDefined();
        expect(screen.getByText("2:15 PM")).toBeDefined();
        expect(screen.getByText("Weekly on Fri")).toBeDefined();
    });

    test("returns to My Clients from the back button", () => {
        renderWithProps({client: dependent, permissions: ["basic"]});
        fireEvent.click(screen.getByRole("button", {name: "Back"}));

        expect(screen.getByText("Clients page")).toBeDefined();
    });
});
