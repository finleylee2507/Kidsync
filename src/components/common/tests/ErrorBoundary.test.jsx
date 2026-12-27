import React from "react";
import {afterEach, beforeEach, describe, expect, test, vi} from "vitest";
import {render, screen} from "@testing-library/react";
import ErrorBoundary from "../ErrorBoundary";

const BrokenPage = () => {
    throw new Error("Test crash");
};

// React and the boundary both log the crash; keep test output quiet.
let consoleSpy;

beforeEach(() => {
    consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
    consoleSpy.mockRestore();
});

describe("error boundary", () => {
    test("shows the fallback when a page crashes", () => {
        render(<ErrorBoundary><BrokenPage/></ErrorBoundary>);

        expect(screen.getByText("Oops! Something went wrong...")).toBeDefined();
    });

    test("offers a real link back home", () => {
        render(<ErrorBoundary><BrokenPage/></ErrorBoundary>);

        const homeLink = screen.getByRole("link", {name: "Go Home"});

        expect(homeLink.getAttribute("href")).toBe("/");
    });
});
