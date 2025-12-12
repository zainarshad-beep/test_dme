import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";

// Function to delete a DMEUser by ID (pk)
const deleteDMEUser = async (id) => {
  const token = localStorage.getItem("token");

  const url = `${BASE_URL}dme-users/?dme_id=${id}`;
  return axios.delete(url, {
    headers: {
      "ngrok-skip-browser-warning": "true",
      "Content-Type": "application/json",
      Authorization: `token ${token}`,
    },
  });
};

// Custom hook for deleting a DMEUser
export const useDeleteDMEUser = () => {
  const queryClient = useQueryClient();

  const { mutate, isLoading, isError } = useMutation({
    mutationFn: (id) => deleteDMEUser(id),
    onSuccess: () => {
      // Invalidate or refetch the DMEUsers list after successful deletion
      queryClient.invalidateQueries("dmeUsers");
    },
    onError: (err) => {
      console.error("Error deleting DMEUser:", err);
    },
  });

  return { mutate, isLoading, isError };
};
