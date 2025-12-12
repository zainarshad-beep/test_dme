import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";
import toast from "react-hot-toast";

const addAdmin = async (adminData) => {
  const token = localStorage.getItem("token");

  const response = await axios.post(`${BASE_URL}admins/create/`, adminData, {
    headers: {
      Authorization: `token ${token}`,
      "ngrok-skip-browser-warning": "true",
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

const useAddAdmin = () => {
  const mutation = useMutation({
    mutationFn: addAdmin,
    onSuccess: (data) => {
      toast.success(
        `Admin ${data.first_name} ${data.last_name} added successfully!`
      );
    },
    onError: (error) => {
      const errorMessage = error.response?.data;
      if (typeof errorMessage === "object") {
        // Handle field-specific errors
        Object.entries(errorMessage).forEach(([field, messages]) => {
          toast.error(`${field}: ${messages.join(", ")}`);
        });
      } else {
        toast.error(
          error.response?.data?.detail ||
            error.response?.data?.message ||
            "Failed to add admin. Please try again."
        );
      }
    },
  });

  return {
    addNewAdmin: mutation.mutate,
    isLoading: mutation.isLoading,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
    reset: mutation.reset,
  };
};

export default useAddAdmin;
