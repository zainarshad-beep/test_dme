import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../config/config";

const fetchUsers = async () => {
  const detail = JSON.parse(localStorage.getItem("detail"));
  const token = localStorage.getItem("token");

  if (!detail || !detail.id) {
    throw new Error("dfc_id is required.");
  }

  const response = await axios.get(`${BASE_URL}dme-users/`, {
    headers: {
      "ngrok-skip-browser-warning": "true",
      Authorization: `token ${token}`,
    },
    params: {
      dfc_id: detail.id,
    },
  });

  return response.data;
};

export const useGetAllDMEAGENCY = () => {
  const {
    data: users,
    isLoading,
    isError,
    error,
    status,
  } = useQuery({
    queryKey: ["GetAllDMEUSERS"],
    queryFn: fetchUsers,
  });

  return {
    users,
    isLoading,
    status,
    isError,
    error,
  };
};

export default useGetAllDMEAGENCY;
