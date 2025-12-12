import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../config/config";

const fetchDmeDashboard = async () => {
  const detail = JSON.parse(localStorage.getItem("detail"));
  const token = localStorage.getItem("token");

  if (!detail?.id) {
    throw new Error("dme_id is required");
  }

  const url = `${BASE_URL}dme-dashboard/${detail.id}/`;

  const response = await axios.get(url, {
    headers: {
      "ngrok-skip-browser-warning": "true",
      Authorization: `token ${token}`,
    },
  });

  return response.data;
};

const useGetAgencyDashboard = () => {
  return useQuery({
    queryKey: ["dmeDashboard"],
    queryFn: fetchDmeDashboard,
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
    retry: 1,
    refetchOnWindowFocus: false,
  });
};

export default useGetAgencyDashboard;
