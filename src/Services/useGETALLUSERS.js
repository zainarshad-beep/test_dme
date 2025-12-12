import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../config/config";

const fetchAllUsers = async () => {
  const token = localStorage.getItem("token");

  const response = await axios.get(`${BASE_URL}users/all/`, {
    headers: {
      "ngrok-skip-browser-warning": "true",
      Authorization: `token ${token}`,
    },
  });

  return response.data; // response contains: admins, dfcs, dme_users, sub_dme_users, dfc_users
};

export const useGetAllUsers = () => {
  const {
    data,
    isLoading,
    isError,
    error,
    status,
  } = useQuery({
    queryKey: ["all-users"],
    queryFn: fetchAllUsers,
  });

  return {
    admins: data?.admins || [],
    dfcs: data?.dfcs || [],
    dmeUsers: data?.dme_users || [],
    subDmeUsers: data?.sub_dme_users || [],
    dfcUsers: data?.dfc_users || [],
    isLoading,
    isError,
    error,
    status,
  };
};

export default useGetAllUsers;
