import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";

// API endpoint for getting a single agency
const fetchAgency = async (id) => {
  const storedData = localStorage.getItem("data");
  const parsedData = JSON.parse(storedData);
  const adminId = parsedData?.id;
  const token = localStorage.getItem("token");

  const response = await axios.get(`${BASE_URL}dfc-admin/?id=${id}`, {
    headers: {
      "ngrok-skip-browser-warning": "true",
      admin_id: adminId, // include admin_id if needed by backend
      Authorization: `token ${token}`,

    },
  });

  return response.data;
};

// Custom hook for fetching a single agency
const useGetSingleAgency = (id = {}) => {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["agency", id],
    queryFn: () => fetchAgency(id),
    enabled: !!id, // only runs if id is truthy
  });

  return {
    agency: data,
    isLoading,
    isError,
    error,
    refetch,
  };
};

export default useGetSingleAgency;
