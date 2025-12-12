import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";

// Function to delete doctor by id (pk)
const DeleteDoctor = async (id) => {
  const token = localStorage.getItem("token");

  const url = `${BASE_URL}active-doctors/${id}/`; // Update with correct endpoint
  return axios.delete(url, {
    headers: {
      "Content-Type": "multipart/form-data",
      Authorization: `token ${token}`,
    },
  });
};

export const useDeleteDoctor = () => {
  const queryClient = useQueryClient();

  const { mutate, isLoading, isError } = useMutation({
    mutationFn: (id) => DeleteDoctor(id),
    onSuccess: () => {
      queryClient.invalidateQueries("doctors"); // Refetch doctors list
    },
    onError: (err) => {
      console.error("Error deleting doctor:", err);
    },
  });

  return { mutate, isLoading, isError };
};
