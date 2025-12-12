import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";

const fetchUsers = async (id) => {
  const detail = JSON.parse(localStorage.getItem("detail"));
  const token = localStorage.getItem("token");

  if (!detail || !detail.id) {
    throw new Error("dfc_id is required.");
  }

  const response = await axios.get(`${BASE_URL}dme-users/`, {
    headers: {
      "Content-Type": "application/json",
      "ngrok-skip-browser-warning": "true",
      Authorization: `token ${token}`,

    },
    params: {
      dfc_id: id,
    },
  });

  return response.data.dmeinfo || [];
};

export const useSingleUsersDetailByAgencyAdmin = (id) => {
  const {
    data: users,
    isLoading,
    isError,
    error,
    status,
  } = useQuery({
    queryKey: ["GetAllDMEUSERS", id], // include id to refetch when id changes
    queryFn: () => fetchUsers(id),
  });

  return {
    users,
    isLoading,
    status,
    isError,
    error,
  };
};

export default useSingleUsersDetailByAgencyAdmin;
