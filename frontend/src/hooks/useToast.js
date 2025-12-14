import toast from 'react-hot-toast';

export const useToast = () => {
    const defaultOptions = {
        duration: 3000,
        position: "top-center",
    }
    const show = (message, options = {}) => {
        toast(message, {
        ...defaultOptions,
        ...options,
        });
    };

    const success = (message, options = {}) => {
        toast.success(message, {
        ...defaultOptions,
        style: {
            background: "#4caf50",
            color: "white",
            ...(options.style || {}),
        },
        ...options,
        });
    };

    const error = (message, options = {}) => {
        toast.error(message, {
        ...defaultOptions,
        style: {
            background: "#f44336",
            color: "white",
            ...(options.style || {}),
        },
        ...options,
        });
    };

    const alert = (message, options = {}) => {       
        toast(message, {
        ...defaultOptions,
        style: {
            background: "#ff9800",
            color: "white",
            ...(options.style || {}),
        },
        ...options,
        });
    };

    return { show, success, error, alert };
};