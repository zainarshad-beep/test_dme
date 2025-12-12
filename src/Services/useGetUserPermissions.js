// src/Services/Permissions/useGetUserPermissions.js
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../config/config";
import { toast } from "react-hot-toast";

const fetchUserPermissions = async (userId) => {
  const token = localStorage.getItem("token");

  try {
    const response = await axios.get(`${BASE_URL}get-permissions/${userId}/`, {
      headers: {
        Authorization: `Token ${token}`,
      },
    });

    return response.data?.permissions || [];
  } catch (error) {
    if (error?.response?.status === 404) {
      toast.error(error?.response?.data?.message || "No permissions found for this user.");
      return []; // return empty list so useQuery does not refetch
    }

    throw error; // let react-query handle all other errors
  }
};

const useGetUserPermissions = (userId) => {
  return useQuery({
    queryKey: ["UserPermissions", userId],
    queryFn: () => fetchUserPermissions(userId),
    enabled: !!userId, // ensure it runs only if ID exists
    retry: false, // ❌ Don't retry if it fails (like 404)
  });
};

export default useGetUserPermissions;
