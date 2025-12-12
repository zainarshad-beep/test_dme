import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";

// Function to delete a product by ID (pk or any identifier)
const deleteProduct = async (id) => {
  const token = localStorage.getItem("token");

  const url = `${BASE_URL}products-admin/?pk=${id}`;
  return axios.delete(url, {
    headers: {
      "ngrok-skip-browser-warning": "true",
      Authorization: `token ${token}`,
    },
  });
};

// Custom hook for deleting a product
export const useDeleteProduct = () => {
  const queryClient = useQueryClient();

  const { mutate, isLoading, isError, isSuccess, error } = useMutation({
    mutationFn: (id) => deleteProduct(id),
    onSuccess: () => {
      // Invalidate or refetch the products list after successful deletion
      queryClient.invalidateQueries("products");
    },
    onError: (err) => {
      console.error("Error deleting product:", err);
    },
  });

  return { mutate, isLoading, isError, isSuccess, error };
};
