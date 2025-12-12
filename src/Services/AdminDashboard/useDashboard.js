import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";

const fetchAdminDashboard = async () => {
  const detail = JSON.parse(localStorage.getItem("detail"));
  const token = localStorage.getItem("token");

  const url = `${BASE_URL}admin-dashboard/${detail.id}`;

  const response = await axios.get(url, {
    headers: {
      Authorization: `token ${token}`,
      "ngrok-skip-browser-warning": "true",
    },
  });

  return response.data;
};

const useDashboard = () => {
  return useQuery({
    queryKey: ["adminDashboard"],
    queryFn: fetchAdminDashboard,
    staleTime: 5 * 60 * 1000, // 5 minutes caching
    retry: 1,
    refetchOnWindowFocus: false,
  });
};

export default useDashboard;
