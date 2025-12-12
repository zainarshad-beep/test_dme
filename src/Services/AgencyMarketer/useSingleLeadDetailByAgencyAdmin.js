import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";

const fetchLeads = async ({ queryKey }) => {
  const [, viewType, id] = queryKey;
  const detail = JSON.parse(localStorage.getItem("detail"));
  const token = localStorage.getItem("token");

  if (!detail?.id) {
    throw new Error("dfc_id is required");
  }

  const response = await axios.get(`${BASE_URL}dfc-bulk-pres/`, {
    params: {
      dfc_id: id,
      type: viewType,
    },
    headers: {
      "ngrok-skip-browser-warning": "true",
      Authorization: `token ${token}`,
    },
  });

  return response.data;
};

export const useSingleLeadDetailByAgencyAdmin = (viewType, id) => {
  const {
    data: leads,
    isLoading,
    isError,
    error,
    refetch, // Now properly exposed
    status,
  } = useQuery({
    queryKey: ["GetAllLEADS", viewType, id], // Add viewType to query key
    queryFn: fetchLeads,
  });

  return {
    leads,
    isLoading,
    isError,
    error,
    status,
    refetch, // Include refetch in return
  };
};
