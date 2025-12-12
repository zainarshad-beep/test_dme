import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios, { Axios } from "axios";
import { BASE_URL } from "../config/config";
import toast from "react-hot-toast";

const assignPermissions = async ({ payload }) => {
  const token = localStorage.getItem("token");

  const response = await axios.post(`${BASE_URL}assign-permissions/`, payload, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `token ${token}`,
    },
  });

  return response.data;
};

const userAssignPermissions = () => {
  const queryClient = useQueryClient();

  const { mutate, isLoading, isSuccess, isError, error } = useMutation({
    mutationFn: assignPermissions,
    onSuccess: (data) => {
      toast.success("Permission assigned successfully");
      queryClient.invalidateQueries(["UserPermissions"]);
    },
    onError: (err) => {
      toast.error("Error assigning permission");
    },
  });

  return {
    assignPermissions: mutate,
    isLoading,
    isSuccess,
    isError,
    error,
  };
};

export default userAssignPermissions;
