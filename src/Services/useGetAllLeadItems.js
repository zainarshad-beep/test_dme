import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useParams } from "react-router-dom";
import { BASE_URL } from "../config/config";

const fetchLeadDetail = async (id, token) => {
  const response = await axios.get(`${BASE_URL}prescriptions/${id}`, {
    headers: {
      "ngrok-skip-browser-warning": "true",
      Authorization: `token ${token}`,
    },
  });
  return response.data;
};

const useGetAllLeadItems = () => {
  const { id } = useParams();
  const token = localStorage.getItem("token");

  const {
    data,
    isLoading,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["leadDetail", id],
    queryFn: () => fetchLeadDetail(id, token),
    enabled: !!id && !!token, // Only fetch if both id and token exist
    staleTime: 5 * 60 * 1000, // optional: cache for 5 minutes
  });

  return {
    data,
    isLoading: isLoading || isFetching,
    error,
    refetch, // optionally expose refetch to trigger manually
  };
};

export default useGetAllLeadItems;
