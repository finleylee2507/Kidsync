import {toast} from "react-toastify";

// Reuses the same toast on retry so an old error doesn't stay next to the new result.
export const showSavingToast = (toastId, message) => {
    if (!toast.isActive(toastId)) {
        toast.loading(message, {toastId});
        return;
    }

    toast.update(toastId, {
        render: message,
        type: toast.TYPE.DEFAULT,
        isLoading: true,
        autoClose: false,
        closeButton: false,
        closeOnClick: false,
    });
};

export const finishSavingToast = (toastId, message, type, autoClose = 2000) => {
    toast.update(toastId, {
        render: message,
        type,
        isLoading: false,
        autoClose,
        closeButton: true,
        closeOnClick: true,
    });
};
