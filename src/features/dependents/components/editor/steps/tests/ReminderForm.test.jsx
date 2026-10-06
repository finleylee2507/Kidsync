import React from "react";
import {afterEach, describe, expect, test, vi} from "vitest";
import {act, fireEvent, render, screen, within} from "@testing-library/react";
import ReminderForm from "../ReminderForm";

const oneTimeDate = new Date(2026, 5, 2);

const savedReminders = () => ({
    reminders: [
        {
            time: "07:15",
            taskName: "Breakfast",
            schedule: {scheduleType: "recurring", weekdays: ["Monday", "Friday"], eventDate: null},
        },
        {
            time: "09:00",
            taskName: "Dentist",
            schedule: {scheduleType: "oneTime", weekdays: [], eventDate: oneTimeDate},
        },
    ],
});

const renderForm = (formData = {reminders: []}) => {
    const props = {
        formData,
        setFormData: vi.fn(),
        nextStep: vi.fn(),
        prevStep: vi.fn(),
    };
    const view = render(<ReminderForm {...props}/>);

    return {...props, ...view};
};

const timeInputs = (container) => [...container.querySelectorAll('input[type="time"]')];

// Each row: time input, task-name text input, schedule control, trash icon.
const taskInputs = (container) => timeInputs(container).map((time) => {
    const row = time.closest(".mantine-Grid-root");
    return row.querySelector('input[type="text"]');
});

const clickNext = async () => {
    await act(async () => {
        fireEvent.click(screen.getByRole("button", {name: "Next"}));
    });
};

const addRow = async () => {
    await act(async () => {
        fireEvent.click(screen.getByRole("button", {name: "Add More Actions"}));
    });
};

// Mantine Select opens and picks options on mouse-down, not click.
const chooseScheduleType = async (label) => {
    await act(async () => {
        fireEvent.mouseDown(screen.getByRole("searchbox", {hidden: true}));
    });
    await act(async () => {
        fireEvent.mouseDown(screen.getByRole("option", {name: label, hidden: true}));
    });
};

describe("ReminderForm", () => {
    test("starts with headers, no rows, and an Add More Actions button", () => {
        const {container} = renderForm();

        expect(screen.getByText("Add Reminders for Caretakers:")).toBeTruthy();
        expect(screen.getByText("Time")).toBeTruthy();
        expect(screen.getByText("Action")).toBeTruthy();
        expect(timeInputs(container)).toHaveLength(0);
    });

    test("an empty submit with no rows passes straight through", async () => {
        const {setFormData, nextStep} = renderForm();
        await clickNext();

        expect(setFormData).toHaveBeenCalledWith({reminders: []});
        expect(nextStep).toHaveBeenCalledTimes(1);
    });

    test("a row with no schedule shows exact errors and auto-opens its schedule editor", async () => {
        const {container, setFormData, nextStep} = renderForm();
        await addRow();

        expect(screen.getByRole("button", {name: "Add Schedule"})).toBeTruthy();
        expect(screen.queryByText("Schedule type")).toBeNull();

        await clickNext();

        expect(screen.getByText("Time is required")).toBeTruthy();
        expect(screen.getByText("Task name is required")).toBeTruthy();
        expect(screen.getByText("Schedule type")).toBeTruthy();
        expect(screen.getByText("Schedule type is required")).toBeTruthy();
        expect(timeInputs(container)).toHaveLength(1);
        expect(setFormData).not.toHaveBeenCalled();
        expect(nextStep).not.toHaveBeenCalled();
    });

    test("a recurring row with no weekdays auto-opens with the weekday message", async () => {
        renderForm({reminders: [{
            time: "07:15",
            taskName: "Breakfast",
            schedule: {scheduleType: "recurring", weekdays: [], eventDate: null},
        }]});
        await clickNext();

        expect(screen.getByText("Please select at least one weekday")).toBeTruthy();
        expect(screen.getByText("Repeating on:")).toBeTruthy();
    });

    test("a one-time row with no date auto-opens with the event-date message", async () => {
        renderForm({reminders: [{
            time: "07:15",
            taskName: "Trip",
            schedule: {scheduleType: "oneTime", weekdays: [], eventDate: null},
        }]});
        await clickNext();

        expect(screen.getByText("Event date is required")).toBeTruthy();
        expect(screen.getByText("Event Date")).toBeTruthy();
    });

    test("a weekly reminder built in the editor is saved into form state", async () => {
        const {container, setFormData, nextStep} = renderForm();
        await addRow();

        fireEvent.change(timeInputs(container)[0], {target: {value: "19:30"}});
        fireEvent.change(taskInputs(container)[0], {target: {value: "Brush teeth"}});

        await act(async () => {
            fireEvent.click(screen.getByRole("button", {name: "Add Schedule"}));
        });
        await chooseScheduleType("Recurring");

        const weekdayGroup = screen.getByText("Repeating on:").closest(".mantine-InputWrapper-root");
        const [monday] = within(weekdayGroup).getAllByRole("checkbox");
        await act(async () => {
            fireEvent.click(monday);
        });
        await clickNext();

        expect(setFormData).toHaveBeenCalledWith({reminders: [{
            time: "19:30",
            taskName: "Brush teeth",
            schedule: {scheduleType: "recurring", eventDate: null, weekdays: ["Monday"]},
        }]});
        expect(nextStep).toHaveBeenCalledTimes(1);
    });

    test("valid prefilled weekly and one-time reminders save unchanged and show Edit Schedule", async () => {
        const {setFormData, nextStep} = renderForm(savedReminders());

        expect(screen.getAllByRole("button", {name: "Edit Schedule"})).toHaveLength(2);
        await clickNext();

        expect(setFormData).toHaveBeenCalledWith(savedReminders());
        expect(nextStep).toHaveBeenCalledTimes(1);
    });

    test("removing a row drops only that reminder", async () => {
        const {container, setFormData} = renderForm(savedReminders());
        const trash = container.querySelectorAll('svg[data-icon="trash-can"]');
        expect(trash).toHaveLength(2);

        await act(async () => {
            fireEvent.click(trash[0]);
        });
        expect(timeInputs(container)).toHaveLength(1);
        await clickNext();

        expect(setFormData).toHaveBeenCalledWith({reminders: [savedReminders().reminders[1]]});
    });

    test("Back keeps an unsaved draft without validating it", async () => {
        const {container, setFormData, prevStep, nextStep} = renderForm(savedReminders());
        fireEvent.change(taskInputs(container)[0], {target: {value: "Late breakfast"}});
        await addRow();

        fireEvent.click(screen.getByRole("button", {name: "Back"}));

        const [draft] = setFormData.mock.calls[0];
        expect(draft.reminders).toHaveLength(3);
        expect(draft.reminders[0].taskName).toBe("Late breakfast");
        expect(draft.reminders[2]).toEqual({
            time: null, taskName: "", schedule: {scheduleType: "", eventDate: null, weekdays: []},
        });
        expect(prevStep).toHaveBeenCalledTimes(1);
        expect(nextStep).not.toHaveBeenCalled();
    });

    test("changing schedule type clears previously picked weekdays/date", async () => {
        const {setFormData} = renderForm({reminders: [savedReminders().reminders[0]]});

        await act(async () => {
            fireEvent.click(screen.getByRole("button", {name: "Edit Schedule"}));
        });
        await chooseScheduleType("One-time");
        await clickNext();

        expect(screen.getByText("Event date is required")).toBeTruthy();
        expect(setFormData).not.toHaveBeenCalled();
    });

    test("switching one-time to recurring drops the old event date from saved state", async () => {
        const {setFormData} = renderForm({reminders: [savedReminders().reminders[1]]});

        await act(async () => {
            fireEvent.click(screen.getByRole("button", {name: "Edit Schedule"}));
        });
        await chooseScheduleType("Recurring");
        const weekdayGroup = screen.getByText("Repeating on:").closest(".mantine-InputWrapper-root");
        await act(async () => {
            fireEvent.click(within(weekdayGroup).getAllByRole("checkbox")[0]);
        });
        await clickNext();

        expect(setFormData.mock.calls[0][0].reminders[0].schedule).toEqual({
            scheduleType: "recurring", eventDate: null, weekdays: ["Monday"],
        });
    });

    test("switching away from recurring and back starts with no weekdays", async () => {
        const {setFormData} = renderForm({reminders: [savedReminders().reminders[0]]});

        await act(async () => {
            fireEvent.click(screen.getByRole("button", {name: "Edit Schedule"}));
        });
        await chooseScheduleType("One-time");
        await chooseScheduleType("Recurring");
        await clickNext();

        expect(screen.getByText("Please select at least one weekday")).toBeTruthy();
        expect(setFormData).not.toHaveBeenCalled();
    });

    describe("accessible row controls", () => {
        const originalMatchMedia = window.matchMedia;

        afterEach(() => {
            window.matchMedia = originalMatchMedia;
        });

        // Mantine's useMediaQuery reads matchMedia; force the mobile layout.
        const useMobileLayout = () => {
            window.matchMedia = vi.fn().mockImplementation((query) => ({
                ...originalMatchMedia(query),
                matches: query === "(max-width:1000px)",
            }));
        };

        test("each row has a labelled time and task input", async () => {
            renderForm(savedReminders());

            expect(screen.getByLabelText("Time for reminder 1").value).toBe("07:15");
            expect(screen.getByLabelText("Task for reminder 2").value).toBe("Dentist");
        });

        test("delete is a named button that removes its own row", async () => {
            const {setFormData} = renderForm(savedReminders());
            const remove = screen.getByRole("button", {name: "Remove reminder 1"});

            expect(remove.tagName).toBe("BUTTON");
            expect(remove.getAttribute("type")).toBe("button");
            expect(remove.querySelector('svg[data-icon="trash-can"]')).toBeTruthy();

            await act(async () => {
                fireEvent.click(remove);
            });
            expect(screen.queryByRole("button", {name: "Remove reminder 2"})).toBeNull();
            await clickNext();

            expect(setFormData).toHaveBeenCalledWith({reminders: [savedReminders().reminders[1]]});
        });

        test("mobile schedule triggers are named buttons that keep the large icons", async () => {
            useMobileLayout();
            renderForm({reminders: [savedReminders().reminders[0]]});
            await addRow();

            const edit = await screen.findByRole("button", {name: "Edit schedule for reminder 1"});
            const add = screen.getByRole("button", {name: "Add schedule for reminder 2"});

            expect(edit.getAttribute("type")).toBe("button");
            expect(edit.querySelector('svg[data-icon="pen-to-square"]').classList.contains("fa-2xl")).toBe(true);
            expect(add.querySelector('svg[data-icon="plus"]').classList.contains("fa-2xl")).toBe(true);
            expect(screen.getByRole("button", {name: "Remove reminder 1"})
                .querySelector("svg").classList.contains("fa-2xl")).toBe(true);
            expect(screen.queryByText("Schedule type")).toBeNull();

            await act(async () => {
                fireEvent.click(add);
            });
            expect(screen.getByText("Schedule type")).toBeTruthy();
            expect(add.getAttribute("aria-expanded")).toBe("true");
        });
    });
});
