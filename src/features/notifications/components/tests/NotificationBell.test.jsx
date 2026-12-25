import React from "react";
import {beforeEach, describe, expect, test, vi} from "vitest";
import {act, fireEvent, render, screen} from "@testing-library/react";
import NotificationBell from "../NotificationBell";
import {useDbData} from "../../../../hooks/useDbData";
import {markNotificationsRead} from "../../../../services/firebase/notifications";

vi.mock("../../../../services/firebase/notifications", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../hooks/useDbData", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);

const records = {
    older: {type: "pickedUp", actorName: "Jordan Demo", childName: "Sam", createdAt: 1000, read: true},
    newer: {type: "emergencyOpened", actorName: "Jordan Demo", childName: "Sam", createdAt: 2000, read: false},
};

const openBell = (name) => act(async () => {
    fireEvent.click(screen.getByRole("button", {name}));
});

beforeEach(() => {
    vi.clearAllMocks();
});

describe("notification bell", () => {
    test("counts unread messages, lists the newest first and marks them read when opened", async () => {
        useDbData.mockReturnValue([records, null]);
        render(<NotificationBell userId="owner-id"/>);

        expect(useDbData).toHaveBeenCalledWith("/notifications/owner-id");
        await openBell("Notifications, 1 unread");

        expect(screen.getAllByText(/Jordan Demo/).map((item) => item.textContent)).toEqual([
            "Jordan Demo opened Sam's emergency info",
            "Jordan Demo picked up Sam",
        ]);
        expect(markNotificationsRead).toHaveBeenCalledWith("owner-id", ["newer"]);
    });

    test("shows an empty list without writing anything", async () => {
        useDbData.mockReturnValue([null, null]);
        render(<NotificationBell userId="owner-id"/>);

        await openBell("Notifications, 0 unread");

        expect(screen.getByText("Nothing new yet.")).toBeDefined();
        expect(markNotificationsRead).not.toHaveBeenCalled();
    });
});
