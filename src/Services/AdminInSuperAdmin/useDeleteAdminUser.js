import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";

const DeleteAdminUser = async ({ user_id }) => {
  const token = localStorage.getItem("token");

  const url = `${BASE_URL}delete-user/?user_type=admin&user_id=${user_id}`;
  return axios.delete(url, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `token ${token}`,
    },
  });
};

export const useDeleteAdminUser = () => {
  const queryClient = useQueryClient();

  const { mutate, isLoading, isError, error } = useMutation({
    mutationFn: ({ user_id }) => DeleteAdminUser({ user_id }),
    onSuccess: (res) => {
      queryClient.invalidateQueries("GET_ALL_ADMIN_USERS"); // Make sure this matches your query key
    },
    onError: (err) => {
      console.log("Error deleting admin user:", err);
    },
  });

  return { mutate, isLoading, isError, error };
};
