import React from "react";
import {describe, expect, test, vi} from "vitest";
import {fireEvent, render, screen} from "@testing-library/react";
import {MemoryRouter, Route, Routes, useParams} from "react-router-dom";
import DependentCard from "../DependentCard";
import {dependent} from "../../../../tests/fixtures";

// The URL identifies the child without carrying a copied record.
const DestinationPage = ({title}) => {
    const {dependentId} = useParams();
    const name = dependentId === "child-id" ? "Sam" : "Unknown";

    return <h1>{`${title}: ${name}`}</h1>;
};

const renderCard = (props = {}) => {
    const card = <DependentCard dependent={dependent} showAll={true}
        href="/dependents/child-id" editHref="/dependents/child-id/edit" {...props}/>;

    render(
        <MemoryRouter initialEntries={["/dependents"]}>
            <Routes>
                <Route path="/dependents" element={card}/>
                <Route path="/dependents/:dependentId" element={<DestinationPage title="Viewing"/>}/>
                <Route path="/dependents/:dependentId/edit" element={<DestinationPage title="Editing"/>}/>
            </Routes>
        </MemoryRouter>
    );
};

describe("dependent card", () => {
    test("the child's name is a link to their profile", async () => {
        renderCard();
        const nameLink = screen.getByRole("link", {name: "Sam Demo"});

        expect(nameLink.getAttribute("href")).toBe("/dependents/child-id");

        fireEvent.click(nameLink);

        expect(await screen.findByRole("heading", {name: "Viewing: Sam"})).toBeDefined();
    });

    test("clicking elsewhere on the card still opens the profile", async () => {
        renderCard();

        fireEvent.click(screen.getByText("Child"));

        expect(await screen.findByRole("heading", {name: "Viewing: Sam"})).toBeDefined();
    });

    test("the update button still opens the edit form", async () => {
        renderCard();

        fireEvent.click(screen.getByRole("button", {name: "Update Info"}));

        expect(await screen.findByRole("heading", {name: "Editing: Sam"})).toBeDefined();
    });

    test("the trash button is named and opens delete confirmation", () => {
        const requestDelete = vi.fn();
        renderCard({onRequestDelete: requestDelete});

        fireEvent.click(screen.getByRole("button", {name: "Delete Sam Demo"}));

        expect(requestDelete).toHaveBeenCalledWith(dependent.id);
        expect(screen.queryByRole("heading", {name: "Viewing: Sam"})).toBeNull();
    });
});
