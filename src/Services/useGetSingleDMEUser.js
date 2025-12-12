import axios from "axios";
import { BASE_URL } from "../config/config";
import { useQuery } from "@tanstack/react-query";

// Fetch single DME user by ID
const fetchSingleDMEUser = async (id) => {
  const token = localStorage.getItem("token");
  const url = `${BASE_URL}/dme-users/${id}/`;
  const response = await axios.get(url, {
    headers: {
      Authorization: `Token ${token}`,
      "Content-Type": "application/json",
      "ngrok-skip-browser-warning": "true", // If you're using ngrok
    },
  });
  return response.data.dmeinfo;
};

// Custom hook
const useGetSingleDMEUser = (id, options = {}) => {
  return useQuery({
    queryKey: ["singleDMEUser", id],
    queryFn: () => fetchSingleDMEUser(id),
    ...options,  // spread options like `enabled`
  });
};

export default useGetSingleDMEUser;
