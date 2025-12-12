import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";

const DeleteStaffUser = async (id) => {
  const token = localStorage.getItem("token");

  const url = `${BASE_URL}sub/dfc/${id}/`; // Ensure this URL is correct
  return axios.delete(url, {
    headers: {
      "Content-Type": "multipart/form-data",
      Authorization: `token ${token}`,
    },
    // data: { pk: id },
  });
};

export const useDeleteAgencyStaffUser = () => {
  const queryClient = useQueryClient();

  const { mutate, isLoading, isError } = useMutation({
    mutationFn: (id) => DeleteStaffUser(id),
    onSuccess: (res) => {
      queryClient.invalidateQueries("GETALLSTAFFUSER");
    },
    onError: (err) => {
      console.log("Error deleting Staff user:", err);
    },
  });

  return { mutate, isLoading, isError };
};
