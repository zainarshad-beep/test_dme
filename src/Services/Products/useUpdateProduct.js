import axios from "axios";
import { BASE_URL } from "../../config/config";

import { useMutation, useQueryClient } from "@tanstack/react-query";

const updateProduct = async (formData) => {
  const detail = JSON.parse(localStorage.getItem("detail"));
  const token = localStorage.getItem("token");

  if (!detail || !detail.id) {
    throw new Error("id is required.");
  }
  detail?.is_admin && formData.append("added_by_user", detail.id);
  detail?.is_dfc && formData.append("added_by_dfc", detail.id);
  detail?.is_dme && formData.append("added_by_dme", detail.id);

  const url = `${BASE_URL}products-admin/`;
  const response = await axios.put(url, formData, {
    headers: {
      "ngrok-skip-browser-warning": "true",
      Authorization: `token ${token}`,
    },
  });
  return response.data;
};

const useUpdateProduct = () => {
  const queryClient = useQueryClient();

  const { mutate, loading, isError } = useMutation({
    mutationFn: (data) => updateProduct(data),
    onSuccess: (res) => {
      queryClient.invalidateQueries("Products");
    },
    onError: (err) => {
      console.log("Error updating Product:", err);
    },
  });

  return {
    updateProduct: mutate,
    loading,
    error: isError ? "Error updating product" : null,
  };
};

export default useUpdateProduct;
