import React from "react";
import {describe, expect, test} from "vitest";
import {fireEvent, render, screen, within} from "@testing-library/react";
import {MemoryRouter, Route, Routes} from "react-router-dom";
import OwnerDependentDetails from "../OwnerDependentDetails";
import {NavigationFixture} from "../../../../../tests/NavigationFixture";
const ViewDependent = (props) => <NavigationFixture renderPage={(navigate) =>
    <OwnerDependentDetails {...props} onBack={() => navigate("/home")}/>}/>;
import {dependent} from "../../../../../tests/fixtures";
import {normalizeDependentRecord} from "../../../model/record";

// Fictional record with every optional value filled in.
const detailedDependent = {
    ...dependent,
    basic: {
        ...dependent.basic,
        profilePic: {fileName: "sam.png", fileLink: "https://files.example.test/sam.png"},
    },
    education: {
        ...dependent.education,
        startTime: "08:05",
        endTime: "15:30",
        busNumber: "12",
        busTime: "07:45",
    },
    generalCare: {
        ...dependent.generalCare,
        bedTime: "20:00",
        allergies: "Peanuts",
    },
    documents: {
        immunizationFile: {fileName: "shots.pdf", fileLink: "https://files.example.test/shots.pdf"},
        insuranceCard: "N/A",
        esaDocuments: "N/A",
        fsaDocuments: {fileName: "fsa.pdf", fileLink: "https://files.example.test/fsa.pdf"},
    },
    reminders: [
        {taskName: "Water plants", time: "09:00", schedule: {scheduleType: "recurring", weekdays: ["Mon", "Wed"]}},
        {taskName: "Dentist", time: "bad", schedule: {scheduleType: "once", eventDate: "2024-03-02T12:00:00.000Z"}},
    ],
};

const renderOwnerView = ({state, props} = {}) => {
    // The real route resolves and normalizes a stored record before rendering its details.
    const record = normalizeDependentRecord(props?.dependent || state);
    render(
        <MemoryRouter initialEntries={[{pathname: "/view-dependent", state}]}>
            <Routes>
                <Route path="/view-dependent" element={<ViewDependent {...props} dependent={record}/>}/>
                <Route path="/home" element={<p>Home page</p>}/>
            </Routes>
        </MemoryRouter>
    );
};

// Opens one accordion section and returns its panel for scoped queries.
const openSection = (name) => {
    const control = screen.getByRole("button", {name});
    fireEvent.click(control);

    return document.getElementById(control.getAttribute("aria-controls"));
};

describe("owner dependent details", () => {
    test("renders the legacy router-state record with every section heading", () => {
        renderOwnerView({state: dependent});

        expect(screen.getByText("Dependent")).toBeDefined();
        expect(screen.getAllByText("Sam Demo").length).toBeGreaterThan(0);

        const sections = [
            "Emergency Information",
            "Basic Information",
            "Education Information",
            "General Care Information",
            "Documents Upload",
            "Reminders for Caretakers",
        ];

        for (const name of sections) {
            expect(screen.getByRole("button", {name}).getAttribute("aria-expanded")).toBe("false");
        }
    });

    test("prefers an explicit dependent prop over router state", () => {
        const other = {...dependent, basic: {...dependent.basic, firstName: "Robin"}};
        renderOwnerView({state: dependent, props: {dependent: other}});

        expect(screen.getAllByText("Robin Demo").length).toBeGreaterThan(0);
        expect(screen.queryByText("Sam Demo")).toBeNull();
    });

    test("shows labeled fields, formatted times and missing values", () => {
        renderOwnerView({props: {dependent: detailedDependent}});

        openSection("Education Information");
        expect(screen.getByText("School Name")).toBeDefined();
        expect(screen.getByText("Demo School")).toBeDefined();
        expect(screen.getByText("8:05 AM")).toBeDefined();
        expect(screen.getByText("3:30 PM")).toBeDefined();
        expect(screen.getByText("7:45 AM")).toBeDefined();

        openSection("General Care Information");
        expect(screen.getByText("8:00 PM")).toBeDefined();
        expect(screen.getByText("Peanuts")).toBeDefined();

        openSection("Basic Information");
        expect(screen.getByText(new Date(dependent.basic.birthday).toLocaleDateString())).toBeDefined();
    });

    test("shows a missing birthday and unset times as their stored placeholders", () => {
        renderOwnerView({props: {dependent: {
            ...dependent,
            basic: {...dependent.basic, birthday: "N/A"},
        }}});

        const education = openSection("Education Information");
        expect(within(education).getAllByText("Not set")).toHaveLength(3);

        openSection("Basic Information");
        const birthday = screen.getByText("Birthday").parentElement;
        expect(within(birthday).getByText("N/A")).toBeDefined();
    });

    test("links uploaded documents and flags missing ones", async () => {
        renderOwnerView({props: {dependent: detailedDependent}});
        openSection("Documents Upload");

        const immunization = await screen.findByRole("link", {name: "shots.pdf"});
        expect(immunization.getAttribute("href")).toBe("https://files.example.test/shots.pdf");
        expect(immunization.getAttribute("target")).toBe("_blank");
        expect(screen.getByRole("link", {name: "fsa.pdf"})).toBeDefined();
        expect(screen.getAllByText("Not uploaded")).toHaveLength(2);
    });

    test("lists reminders with formatted time and schedule", async () => {
        renderOwnerView({props: {dependent: detailedDependent}});
        openSection("Reminders for Caretakers");

        const rows = await screen.findAllByRole("row");
        expect(rows).toHaveLength(3);
        expect(within(rows[1]).getByText("Water plants")).toBeDefined();
        expect(within(rows[1]).getByText("9:00 AM")).toBeDefined();
        expect(within(rows[1]).getByText("Weekly on Mon, Wed")).toBeDefined();
        expect(within(rows[2]).getByText("Not set")).toBeDefined();
        expect(within(rows[2]).getByText(new Date("2024-03-02T12:00:00.000Z").toLocaleDateString())).toBeDefined();
    });

    test("tolerates reminders and documents missing from the stored record", () => {
        const {reminders, documents, ...withoutLists} = dependent;
        renderOwnerView({props: {dependent: withoutLists}});

        const reminderPanel = openSection("Reminders for Caretakers");
        expect(within(reminderPanel).queryByRole("table", {hidden: true})).toBeNull();
        expect(within(reminderPanel).getByText("N/A")).toBeDefined();

        const documentPanel = openSection("Documents Upload");
        expect(within(documentPanel).getAllByText("Not uploaded")).toHaveLength(4);
    });

    test("reads keyed reminder lists the database may return", () => {
        renderOwnerView({props: {dependent: {
            ...detailedDependent,
            reminders: {a: detailedDependent.reminders[0]},
        }}});
        openSection("Reminders for Caretakers");

        expect(screen.getByText("Water plants")).toBeDefined();
    });

    test("returns home from the back button", () => {
        renderOwnerView({props: {dependent}});
        fireEvent.click(screen.getByRole("button", {name: "Back"}));

        expect(screen.getByText("Home page")).toBeDefined();
    });
});
