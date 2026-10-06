import React from "react";
import {describe, expect, test, vi} from "vitest";
import {fireEvent, render, screen} from "@testing-library/react";
import BasicForm from "../BasicForm";
import EmergencyForm from "../EmergencyForm";
import {dependent} from "../../../../../../tests/fixtures";

const phone = "+1 (555) 020-1002";

describe("dependent-form phone labels", () => {
    test("lets a user find and edit the child phone field by its label", () => {
        const save = vi.fn();
        const next = vi.fn();
        render(<BasicForm formData={{...dependent.basic,
            birthday: new Date(dependent.basic.birthday), profilePic: null,
            phoneNumber: "", sex: "male",
        }} setFormData={save} nextStep={next} isEditMode={false}/>);

        const input = screen.getByRole("textbox", {name: "Phone Number"});
        fireEvent.change(input, {target: {value: phone}});
        fireEvent.click(screen.getByRole("button", {name: "Next"}));

        expect(save).toHaveBeenCalledWith(expect.objectContaining({phoneNumber: phone}));
        expect(next).toHaveBeenCalledTimes(1);
    });

    test("lets a user find and edit the emergency phone field by its label", () => {
        const save = vi.fn();
        const next = vi.fn();
        render(<EmergencyForm formData={dependent.emergency}
            setFormData={save} nextStep={next} prevStep={vi.fn()}/>);

        const input = screen.getByRole("textbox", {name: /Emergency Contact Phone/});
        fireEvent.change(input, {target: {value: phone}});
        fireEvent.click(screen.getByRole("button", {name: "Next"}));

        expect(save).toHaveBeenCalledWith(expect.objectContaining({emergencyContactPhone: phone}));
        expect(next).toHaveBeenCalledTimes(1);
    });
});
