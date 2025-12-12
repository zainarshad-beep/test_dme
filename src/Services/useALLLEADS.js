import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../config/config"; // Adjust the import based on your file structure

const fetchLeads = async () => {
  const token = localStorage.getItem("token");

  const response = await axios.get(`${BASE_URL}leads-admin/`, {
    headers: {
      "ngrok-skip-browser-warning": "true",
      Authorization: `token ${token}`,
    },
  });

  return response.data;
};

export const useALLLEADS = () => {
  const {
    data: leads,
    isLoading,
    isError,
    error,
    status,
  } = useQuery({
    queryKey: ["GetAllLeads"],
    queryFn: fetchLeads,
  });

  return { leads, isLoading, status, isError, error };
};

export default useALLLEADS;
