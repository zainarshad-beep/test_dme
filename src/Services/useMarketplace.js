import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../config/config";

const fetchLeads = async ({ queryKey }) => {
  const [, viewType] = queryKey;
  const token = localStorage.getItem("token");

  const response = await axios.get(`${BASE_URL}marketplace/`, {
    params: {
      type: viewType,
    },
    headers: {
      Authorization: `token ${token}`,
    },
  });

  return response.data;
};

export const useMarketplace = (viewType) => {
  const {
    data: market_data,
    isLoading,
    isError,
    error,
    refetch, // Now properly exposed
    status,
  } = useQuery({
    queryKey: ["GetAllLEADS", viewType], // Add viewType to query key
    queryFn: fetchLeads,
  });

  return {
    market_data,
    isLoading,
    isError,
    error,
    status,
    refetch, // Include refetch in return
  };
};
