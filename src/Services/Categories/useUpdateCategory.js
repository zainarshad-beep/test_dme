import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";

// Update category function
const updateCategory = async (formData) => {
  const detail = JSON.parse(localStorage.getItem("detail"));
  const token = localStorage.getItem("token");

  if (!detail || !detail.id) {
    throw new Error("id is required.");
  }
  // detail?.is_admin && formData.append("added_by_user", detail.id);
  // detail?.is_superadmin && formData.append("added_by_user", detail.id);
  // detail?.is_dfc && formData.append("added_by_dfc", detail.id);
  // detail?.is_dme && formData.append("added_by_dme", detail.id);

  const url = `${BASE_URL}categories-admin/`;
  const response = await axios.put(url, formData, {
    headers: {
      "ngrok-skip-browser-warning": "true",
      Authorization: `token ${token}`,
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

// Custom hook for updating category
const useUpdateCategory = () => {
  const queryClient = useQueryClient(); // Initialize the query client

  const { mutate, isLoading, isError } = useMutation({
    mutationFn: (data) => updateCategory(data), // Pass formData
    onSuccess: (res) => {
      queryClient.invalidateQueries("categories"); // Invalidate the categories query after successful update
    },
    onError: (err) => {
      console.log("Error updating category:", err);
    },
  });

  return {
    updateCategory: mutate,
    loading: isLoading,
    error: isError ? "Error updating category" : null,
  };
};

export default useUpdateCategory;
