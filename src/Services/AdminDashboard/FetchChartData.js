// src/Services/AdminDashboard/fetchChartData.js
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";

const fetchAdminDashboardChart = async (days) => {
  const detail = JSON.parse(localStorage.getItem("detail"));
  const token = localStorage.getItem("token");

  const url = `${BASE_URL}chart-data/?days=${days}&admin_id=${detail.id}`;

  const response = await axios.get(url, {
    headers: {
      Authorization: `token ${token}`,
      "ngrok-skip-browser-warning": "true"
    },
  });

  return response.data;
};

const useChartData = (days) => {
  return useQuery({
    queryKey: ["adminDashboardChart", days],
    queryFn: () => fetchAdminDashboardChart(days),
    staleTime: 5 * 60 * 1000, // 5 minutes caching
    retry: 1,
    refetchOnWindowFocus: false,
  });
};

export default useChartData;
