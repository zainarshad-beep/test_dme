import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";
import toast from "react-hot-toast";

// Function to delete a subcategory by ID (pk)
const deletesubCategory = async (id) => {
  const token = localStorage.getItem("token");

  const url = `${BASE_URL}sub-categories-admin/?pk=${id}`;
  return axios.delete(url, {
    headers: {
      "ngrok-skip-browser-warning": "true",
      Authorization: `token ${token}`,
    },
  });
};

// Custom hook for deleting a subcategory
export const useDeleteSubCategory = () => {
  const queryClient = useQueryClient();

  const { mutate, isLoading, isError } = useMutation({
    mutationFn: (id) => deletesubCategory(id),
    onSuccess: (res) => {
      queryClient.invalidateQueries("subCategories");
      toast.success("Subcategory Deleted Successfully");
    },

    onError: (err) => {
      console.log("Error deleting category:", err);
    },
  });

  return { mutate, isLoading, isError };
};
