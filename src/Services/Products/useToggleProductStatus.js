import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";
import { toast } from "react-hot-toast";

const toggleProductStatusAPI = async ({ id, isActive }) => {
  const detail = JSON.parse(localStorage.getItem("detail"));
  const token = localStorage.getItem("token");

  if (!detail || !detail.id) {
    throw new Error("User detail or ID is missing.");
  }

  const formData = new FormData();

  // Append fields conditionally based on user role
  detail?.is_admin && formData.append("added_by_user", detail.id);
  detail?.is_superadmin && formData.append("added_by_user", detail.id);
  detail?.is_dfc && formData.append("added_by_dfc", detail.id);
  detail?.is_dme && formData.append("added_by_dme", detail.id);

  // Important: Use "id" instead of "pk" so backend can find it
  formData.append("is_active", isActive);
  formData.append("id", id); // <-- Changed from "pk" to "id"

  const url = `${BASE_URL}products-admin/`;

  const response = await axios.put(url, formData, {
    headers: {
      "ngrok-skip-browser-warning": "true",
      Authorization: `token ${token}`,
    },
  });

  return response.data;
};

const useToggleProductStatus = (onSuccess) => {
  const queryClient = useQueryClient();

  const { mutate, isLoading, isError, error, isSuccess, data } = useMutation({
    mutationFn: toggleProductStatusAPI,
    onError: (err) => {
      toast.error("Failed to update product status.");
    },
    onSuccess: (data) => {
      if (onSuccess) onSuccess(data);
      queryClient.invalidateQueries(["GetAllCategories"]);
      toast.success(data?.message || "Product status updated!");
    },
  });

  return {
    toggleProductStatus: mutate,
    isLoading,
    isError,
    error,
    isSuccess,
    data,
  };
};

export default useToggleProductStatus;
