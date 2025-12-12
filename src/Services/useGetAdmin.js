// src/Services/useGetAdmins.js
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../config/config";

const fetchAdmins = async () => {
  const token = localStorage.getItem("token");

  const response = await axios.get(`${BASE_URL}admins/`, {
    headers: {
      "Content-Type": "multipart/form-data",
      Authorization: `token ${token}`,
       "ngrok-skip-browser-warning": "true"
    },
  });

  return response?.data || [];
};

const useGetAdmins = () => {
  const {
    data: admins = [],
    isLoading,
    isError,
    error,
    status,
  } = useQuery({
    queryKey: ["GetAllAdmins"],
    queryFn: fetchAdmins,
  });

  return { admins, isLoading, isError, error, status };
};

export default useGetAdmins;
