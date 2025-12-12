import {
    useMutation,
    useQueryClient
} from "@tanstack/react-query";
import axios from "axios";
import {
    BASE_URL
} from "../config/config";

const DeleteDMEUser = async (id) => {
    const token = localStorage.getItem("token");

    const url = `${BASE_URL}dme-users/`;
    return axios.delete(url, {
        headers: {
            "ngrok-skip-browser-warning": "true",
            Authorization: `token ${token}`,
          },
        params: {

            dme_id: id,
        }
    });
};

export const useDELDMEUser = () => {
    const queryClient = useQueryClient();

    const {
        mutate,
        isLoading: isDeleting,
        isError,
    } = useMutation({
        mutationFn: (id) => DeleteDMEUser(id),
        onSuccess: () => {
            queryClient.invalidateQueries(["GetAllDMEUSERS"]);
        },
        onError: (err) => {
            console.log("Error deleting DME Agency:", err);
        },
    });

    return {
        mutate,
        isDeleting,
        isError,
        isLoading: isDeleting
    };
};