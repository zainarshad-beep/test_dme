import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../config/config"; // Adjust if needed

// Function to fetch DME users
const fetchDMEUsers = async () => {
  const storedData = localStorage.getItem("data");

  const parsedData = JSON.parse(storedData); // Parse JSON
  const adminId = parsedData?.id; // Extract only the id

  const detail = JSON.parse(localStorage.getItem("detail"));
  const token = localStorage.getItem("token");

  if (!detail?.id) {
    throw new Error("dfc_id is required");
  }
  // if (detail?.is_admin) {
    const response = await axios.get(
      `${BASE_URL}dme-users/?admin_id=${adminId}`,
      {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `token ${token}`, // <-- set Authorization header
          "ngrok-skip-browser-warning": "true",
        },
      }
    );

    return response?.data?.dmeinfo || [];
  // } else if (detail?.is_superadmin) {
  //   const response = await axios.get(`${BASE_URL}get-all-dme/`, {
  //     headers: {
  //       "Content-Type": "multipart/form-data",
  //       "ngrok-skip-browser-warning": "true",
  //       Authorization: `token ${token}`, // <-- set Authorization header
  //     },
  //   });

  //   return response?.data || [];
  // }
};

// Custom hook
export const useGetAllDMEUsers = () => {
  const {
    data: dmeUsers = [],
    isLoading,
    isError,
    error,
    status,
  } = useQuery({
    queryKey: ["GetAllDMEUsers"],
    queryFn: fetchDMEUsers, // No need to pass adminId separately here
  });

  return { dmeUsers, isLoading, isError, error, status };
};

export default useGetAllDMEUsers;
