// path: ../Services/AdminInSuperAdmin/useEditAdminInSuperAdmin.js
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";
import toast from "react-hot-toast";

const editAdmin = async ({ id, updatedData }) => {
  const token = localStorage.getItem("token");

  const response = await axios.put(
    `${BASE_URL}update-admin/${id}/`,
    updatedData,
    {
      headers: {
        Authorization: `token ${token}`,
        "Content-Type": "multipart/form-data",
        "ngrok-skip-browser-warning": "true",
      },
    }
  );

  return response.data;
};

const useEditAdmin = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: editAdmin,
    onSuccess: (data, variables) => {
      toast.success("Admin updated successfully!");
      queryClient.invalidateQueries(["admin", variables.id]);
      queryClient.invalidateQueries(["admins"]); // Invalidate the list query if you have one
    },
    onError: (error) => {
      const msg = error?.response?.data?.detail || "Failed to update admin.";
      toast.error(msg);
    },
  });

  return {
    editAdminDetails: mutation.mutate,
    isLoading: mutation.isPending,
    isError: mutation.isError,
  };
};

export default useEditAdmin;
