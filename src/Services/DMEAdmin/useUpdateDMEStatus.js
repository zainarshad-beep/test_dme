// src/Services/DMEAdmin/useUpdateDMEStatus.js
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";

const updateUserStatus = async ({ userId, isActive }) => {
  const token = localStorage.getItem("token");

  const response = await axios.patch(
    `${BASE_URL}dme-users/${userId}/`,
    { is_active: isActive },
    {
      headers: {
        "ngrok-skip-browser-warning": "true",
        Authorization: `token ${token}`,
      },
    }
  );
  return response.data;
};

export const useUpdateDMEStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateUserStatus,
    onSuccess: () => {
      queryClient.invalidateQueries(["GetAllDMEUsers"]);
    },
  });
};
