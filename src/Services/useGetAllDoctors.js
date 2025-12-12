import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../config/config";

const fetchDoctors = async () => {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Token not found in localStorage");
  }

  const response = await axios.get(`${BASE_URL}active-doctors/`, {
    headers: {
      Authorization: `Token ${token}`,
      "Content-Type": "application/json",
      "ngrok-skip-browser-warning": "true",
    },
  });

  return response.data;
};

export const useGETALLDOCTORS = () => {
  const {
    data,
    isLoading,
    isError,
    error,
    status,
    refetch,
  } = useQuery({
    queryKey: ["GETALLDOCTORS"],
    queryFn: fetchDoctors,
  });

  return { data, isLoading, isError, error, status, refetch };
};

export default useGETALLDOCTORS;
