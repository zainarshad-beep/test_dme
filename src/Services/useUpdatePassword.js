import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../config/config";
import toast from "react-hot-toast";

const updatePassword = async ({
  user_type,
  user_id,
  new_password,
  confirm_password,
}) => {
  const token = localStorage.getItem("token");

  const response = await axios.post(
    `${BASE_URL}update-password/?user_type=${user_type}&user_id=${user_id}`,
    { new_password, confirm_password },
    {
      headers: {
        Authorization: `token ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
};

const useUpdatePassword = () => {
  return useMutation({
    mutationFn: updatePassword,
    onSuccess: () => {
      toast.success("Password updated successfully!");
    },
    onError: (error) => {
      toast.error(
        error?.response?.data?.message || "Failed to update password"
      );
    },
  });
};

export default useUpdatePassword;
