import {toast} from "react-toastify";

// A form keeps one toast for its save. A retry turns the old result back into
// "loading" instead of adding a second toast next to it.
export const showSavingToast = (toastId, message) => {
    if (toast.isActive(toastId)) {
        toast.update(toastId, {
            render: message,
            type: toast.TYPE.DEFAULT,
            isLoading: true,
            autoClose: false,
            closeButton: false,
            closeOnClick: false,
        });
    } else {
        toast.loading(message, {toastId});
    }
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
