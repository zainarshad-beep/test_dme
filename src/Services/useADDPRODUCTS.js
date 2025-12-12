import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../config/config";

// Function to add a new product
const AddProducts = async (formData) => {
  const detail = JSON.parse(localStorage.getItem("detail"));
  const token = localStorage.getItem("token");

  if (!detail || !detail.id) {
    throw new Error("id is required.");
  }
  detail?.is_admin && formData.append("added_by_user", detail.id);
  detail?.is_superadmin && formData.append("added_by_user", detail.id);
  detail?.is_dfc && formData.append("added_by_dfc", detail.id);
  detail?.is_dme && formData.append("added_by_dme", detail.id);

  const url = `${BASE_URL}products-admin/`;
  const admin_id = localStorage.getItem("admin_id");

  // Append added_by to formData
  // formData.append("added_by", admin_id);

  const response = await axios.post(url, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
      Authorization: `token ${token}`,
    },
  });
  return response.data;
};

// Custom hook to add a product
const useADDPRODUCTS = (onSuccess, onError) => {
  const { mutate, isLoading, isError, error, isSuccess, data } = useMutation({
    mutationFn: AddProducts,
    onError: (err) => {
      if (onError) onError(err); // Optional external error handler
    },
    onSuccess: (responseData) => {
      if (onSuccess) onSuccess(responseData); // Optional external success handler
    },
  });

  return {
    mutate,
    isLoading,
    isError,
    error,
    isSuccess,
    data,
  };
};

export default useADDPRODUCTS;
