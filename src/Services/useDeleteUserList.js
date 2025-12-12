// src/Services/Users/useDeleteUser.js
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { toast } from "react-hot-toast";
import { BASE_URL } from "../config/config";

const deleteUserAPI = async ({ user_type, user_id }) => {
  const token = localStorage.getItem("token");

  if (!user_type || !user_id) {
    throw new Error("Missing user_type or user_id");
  }

  const response = await axios.delete(`${BASE_URL}delete-user/`, {
    params: { user_type, user_id },
    headers: {
      Authorization: `Token ${token}`,
    },
  });

  return response.data;
};
const useDeleteUser = () => {
  const queryClient = useQueryClient();

  const { mutate, isLoading, isError, error, isSuccess } = useMutation({
    mutationFn: deleteUserAPI,
    onSuccess: (data) => {
      toast.success(data?.message || "User deleted successfully");
      queryClient.invalidateQueries(["GetAllUsers","GetAllAdmins"]);
    },
    onError: (err) => {
      toast.error("Failed to delete user");
    },
  });

  return {
    deleteUser: mutate,
    isLoading,
    isError,
    error,
    isSuccess,
  };
};

export default useDeleteUser;
