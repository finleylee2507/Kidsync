import React from "react";
import {describe, expect, test, vi} from "vitest";
import {act, fireEvent, render, screen} from "@testing-library/react";
import ReminderForm from "../ReminderForm";

// Own file on purpose: React prints each input warning once per module, so earlier
// tests in a shared file would hide a regression here.
const renderForm = () => {
    const props = {formData: {reminders: []}, setFormData: vi.fn(), nextStep: vi.fn(), prevStep: vi.fn()};
    render(<ReminderForm {...props}/>);

    return props;
};

const addRow = async () => {
    await act(async () => {
        fireEvent.click(screen.getByRole("button", {name: "Add More Actions"}));
    });
};

describe("ReminderForm input warnings", () => {
    test("adding and typing in a new row logs no React input warnings and keeps a blank time unsaved", async () => {
        const errors = vi.spyOn(console, "error").mockImplementation(() => {});

        try {
            const {setFormData} = renderForm();
            await addRow();

            expect(screen.getByLabelText("Time for reminder 1").value).toBe("");
            fireEvent.change(screen.getByLabelText("Task for reminder 1"), {target: {value: "Nap"}});
            fireEvent.click(screen.getByRole("button", {name: "Back"}));
            expect(setFormData.mock.calls[0][0].reminders[0]).toMatchObject({time: "", taskName: "Nap"});

            fireEvent.change(screen.getByLabelText("Time for reminder 1"), {target: {value: "13:00"}});
            expect(screen.getByLabelText("Time for reminder 1").value).toBe("13:00");

            const inputWarnings = errors.mock.calls
                .map((call) => String(call[0]))
                .filter((text) => /should not be null|uncontrolled input to be controlled/.test(text));
            expect(inputWarnings).toEqual([]);
        } finally {
            errors.mockRestore();
        }
    });
});
