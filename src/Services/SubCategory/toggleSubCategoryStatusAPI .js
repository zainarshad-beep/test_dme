import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";
import { toast } from "react-hot-toast";

// Mutation function to toggle sub-category status
const toggleSubCategoryStatusAPI = async ({ id, isActive }) => {
  const token = localStorage.getItem("token");
  const url = `${BASE_URL}sub-categories-admin/`; // Adjusted endpoint for sub-categories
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

const useToggleSubCategoryStatus = (onSuccess) => {
  const queryClient = useQueryClient();

  const { mutate, isLoading, isError, error, isSuccess, data } = useMutation({
    mutationFn: toggleSubCategoryStatusAPI,
    onError: (err) => {
      toast.error("Failed to update sub-category status.");
    },
    onSuccess: (data) => {
      if (onSuccess) onSuccess(data);
      // Invalidate relevant queries - adjust query key as needed
      queryClient.invalidateQueries(["GetAllSubCategories"]);
      toast.success(data?.message || "Sub-category status updated!");
    },
  });

  return {
    toggleSubCategoryStatus: mutate,
    isLoading,
    isError,
    error,
    isSuccess,
    data,
  };
};

export default useToggleSubCategoryStatus;
