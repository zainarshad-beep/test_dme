import {
    useMutation,
    useQueryClient
} from "@tanstack/react-query";

import axios from "axios";
import {
    BASE_URL
} from "../config/config";
import { toast } from "react-hot-toast"; 

const UpdateDMEStatus = async (id) => {
    const token = localStorage.getItem("token");

    const url = `${BASE_URL}dme-users/${id}/toggle-status/`;
    const response = await axios.post(url, null, {
        headers: {
            "ngrok-skip-browser-warning": "true",
            Authorization: `token ${token}`,
          },
    });
    return response.data;
};

const useDFCStatus = (onSuccess) => {
    const queryClient = useQueryClient();
    const {
        mutate,
        isLoading,
        isError,
        error,
        isSuccess,
        data
    } = useMutation({
        mutationFn: UpdateDMEStatus,
        onError: (err) => {
            console.error("Error:", err);
        },
        onSuccess: (data) => {
            if (onSuccess) onSuccess(data);
            queryClient.invalidateQueries(["GetAllDMEUSERS"]);
            toast.success(data?.message);
        },
    });

    return {
        mutate,
        isLoading,
        isError,
        error,
        isSuccess,
        data,
    };
};

export default useDFCStatus;