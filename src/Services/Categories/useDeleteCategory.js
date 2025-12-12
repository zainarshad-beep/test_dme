import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";

// Function to delete category by id (pk)
const DeleteCategory = async (id) => {
  const token = localStorage.getItem("token");

  const url = `${BASE_URL}categories-admin/?pk=${id}`; // Ensure this URL is correct
  return axios.delete(url, {
    headers: {
      "Content-Type": "multipart/form-data",
      Authorization: `token ${token}`,
    },
    // data: { pk: id },
  });
};

export const useDeleteCategory = () => {
  const queryClient = useQueryClient();

  const { mutate, isLoading, isError } = useMutation({
    mutationFn: (id) => DeleteCategory(id),
    onSuccess: (res) => {
      queryClient.invalidateQueries("categories");
    },
    onError: (err) => {
      console.log("Error deleting category:", err);
    },
  });

  return { mutate, isLoading, isError };
};
