import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";

const AddStaffUSer = async (payload) => {
  const detail = JSON.parse(localStorage.getItem("detail"));
  const token = localStorage.getItem("token");

  if (!detail || !detail.id) {
    throw new Error("id is required.");
  }
  detail?.is_dfc && payload.append("main_dfc_id", detail.id);

  const url = `${BASE_URL}sub/dfc/`;
  const response = await axios.post(url, payload, {
    headers: {
      "ngrok-skip-browser-warning": "true",
      Authorization: `token ${token}`,
    },
  });
  return response.data; // Return the newly added category
};

const useAddAgencyStaffUser = (onSuccess) => {
  const { mutate, isLoading, isError, error, isSuccess, data } = useMutation({
    mutationFn: AddStaffUSer,
    onError: (err) => {
      console.error("Error adding staff user:", err);
    },
    onSuccess: (data) => {
      if (onSuccess) onSuccess(data); // Invoke the onSuccess callback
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

export default useAddAgencyStaffUser;
