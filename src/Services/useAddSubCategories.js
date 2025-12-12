import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../config/config";

// Function to add a new category
const addsubCategory = async (formData) => {
  const detail = JSON.parse(localStorage.getItem("detail"));
  const token = localStorage.getItem("token");

  if (!detail || !detail.id) {
    throw new Error("id is required.");
  }
  detail?.is_admin && formData.append("added_by_user", detail.id);
  detail?.is_superadmin && formData.append("added_by_user", detail.id);
  detail?.is_dfc && formData.append("added_by_dfc", detail.id);
  detail?.is_dme && formData.append("added_by_dme", detail.id);

  const url = `${BASE_URL}sub-categories-admin/`;
  const response = await axios.post(url, formData, {
    headers: {
      "ngrok-skip-browser-warning": "true",
      Authorization: `token ${token}`,
    },
  });
  return response.data; // Return the newly added category
};

const useAddsubCategories = () => {
  const { mutate, isLoading, isError, error, isSuccess, data } = useMutation({
    mutationFn: addsubCategory,
    onError: (err) => {
      console.error("Error adding category:", err);
    },
    onSuccess: (data) => {
      console.log("Sub Category added successfully:", data);
    },
  });

  return {
    mutate, // The mutate function to call to add a category
    isLoading, // Loading state
    isError, // Error state
    error, // Error object
    isSuccess, // Success state
    data, // The newly added category data on success
  };
};

export default useAddsubCategories;
