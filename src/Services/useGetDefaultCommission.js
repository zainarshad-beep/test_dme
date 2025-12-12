import { useQuery } from "@tanstack/react-query"
import axios from "axios"
import { BASE_URL } from "../config/config"

// ✅ Fetch commission API call
const fetchDefaultCommission = async () => {
  const token = localStorage.getItem("token")

  const url = `${BASE_URL}default-commission/`
  const response = await axios.get(url, {
    headers: {
      "ngrok-skip-browser-warning": "true",
      Authorization: `token ${token}`,
      "Content-Type": "application/json",
    },
  })

  return response.data
}

// ✅ Custom hook to get default commission
const useGetDefaultCommission = () => {
  return useQuery({
    queryKey: ["commission"], // cache key
    queryFn: fetchDefaultCommission,
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}

export default useGetDefaultCommission
