import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../config/config"; // Adjust the import path

const fetchAgencies = async () => {
  const token = localStorage.getItem("token");
  const detail = JSON.parse(localStorage.getItem("detail"));

  if (!detail?.id) {
    throw new Error("dfc_id is required");
  }

  if (!token) {
    throw new Error("No token found. Please log in.");
  }

  const response = await axios.get(
    `${BASE_URL}dfc-admin/?admin_id=${detail.id}`,
    {
      headers: {
        Authorization: `token ${token}`,
       "ngrok-skip-browser-warning": "true"
         // <-- Correct Authorization header
      },
    }
  );

  return response.data;

  // if (detail?.is_admin) {
  //   const response = await axios.get(
  //     `${BASE_URL}dfc-admin/?admin_id=${detail.id}`,
  //     {
  //       headers: {
  //         Authorization: `token ${token}`, // <-- Correct Authorization header
  //       },
  //     }
  //   );

  //   return response.data;
  // } else {
  //   throw new Error("User is not an admin");
  // }
};

export const useGetAllAgencies = () => {
  const {
    data: agency,
    isLoading,
    isError,
    error,
    status,
  } = useQuery({
    queryKey: ["all-agencies"],
    queryFn: fetchAgencies,
  });

  return { agency, isLoading, status, isError, error };
};

export default useGetAllAgencies;
