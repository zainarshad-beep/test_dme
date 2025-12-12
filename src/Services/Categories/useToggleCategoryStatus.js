import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";
import { toast } from "react-hot-toast";

// Mutation function to toggle category status
const toggleCategoryStatusAPI = async ({ id, isActive }) => {
  const token = localStorage.getItem("token");
  const url = `${BASE_URL}categories-admin/`; // Adjust to match your backend URL
  const formData = new FormData();
  formData.append("is_active", isActive);
  formData.append("pk", id);
  const response = await axios.put(url, formData, {
    headers: {
      "ngrok-skip-browser-warning": "true",
      Authorization: `token ${token}`,
    },
  });

  return response.data;
};

const useToggleCategoryStatus = (onSuccess) => {
  const queryClient = useQueryClient();

  const { mutate, isLoading, isError, error, isSuccess, data } = useMutation({
    mutationFn: toggleCategoryStatusAPI,
    onError: (err) => {
      toast.error("Failed to update category status.");
    },
    onSuccess: (data) => {
      if (onSuccess) onSuccess(data);
      queryClient.invalidateQueries(["GetAllCategories"]);
      toast.success(data?.message || "Category status updated!");
    },
  });

  return {
    toggleCategoryStatus: mutate,
    isLoading,
    isError,
    error,
    isSuccess,
    data,
  };
};

export default useToggleCategoryStatus;
