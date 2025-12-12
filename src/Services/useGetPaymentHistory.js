import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../config/config";

const useGETTransactionHistory = () => {
  const detail = JSON.parse(localStorage.getItem("detail"));
  const token = localStorage.getItem("token");

  if (!detail || !token) {
    throw new Error("User details or token not found in localStorage.");
  }

  const userType = detail?.is_admin
    ? "admin"
    : detail?.is_dfc
    ? "dfc"
    : "dmeuser";

  return useQuery({
    queryKey: ["transaction-history", detail.id],
    queryFn: async () => {
      const response = await axios.get(
        `${BASE_URL}/transaction-history/?user_id=${detail.id}&user_type=${userType}`,
        {
          headers: {
            Authorization: `Token ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true", // remove if not using ngrok
          },
        }
      );
      return response.data;
    },
    enabled: !!detail?.id,
  });
};

export default useGETTransactionHistory;
