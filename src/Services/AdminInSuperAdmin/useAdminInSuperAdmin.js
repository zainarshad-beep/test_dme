import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";

const fetchAdmins = async () => {
  const token = localStorage.getItem("token");

  const response = await axios.get(`${BASE_URL}admins/`, {
    headers: {
      Authorization: `token ${token}`,
       "ngrok-skip-browser-warning": "true",
    },
  });

  return response.data; // Make sure your API returns an array or object of admins
};

const useAdminInSuperAdmin = () => {
  const {
    data: admins,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["adminsList"],
    queryFn: fetchAdmins,
  });

  return {
    admins,
    isLoading,
    isError,
    error,
    refetch,
  };
};

export default useAdminInSuperAdmin;
