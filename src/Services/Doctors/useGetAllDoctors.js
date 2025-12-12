import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "./../../config/config";

const fetchDoctors = async () => {
  const admin = Number(localStorage.getItem("admin_id"));
  const token = localStorage.getItem("token");

  const response = await axios.get(
    // Use POST to send body
    `${BASE_URL}doctors/`,
    { admin_id: admin }, // Sending admin_id in the body
    {
      headers: {
        "ngrok-skip-browser-warning": "true",
        Authorization: `token ${token}`,
      },
    }
  );

  return response;
};

export const useGetAllDoctors = () => {
  const { data, isLoading, isError, error, status } = useQuery({
    queryKey: ["GetAllDoctors"],
    queryFn: fetchDoctors,
  });

  return { data, isLoading, status, isError, error };
};

export default useGetAllDoctors;
