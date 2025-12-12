import { useQuery } from "@tanstack/react-query"
import axios from "axios"
import { BASE_URL } from "../config/config"

// ✅ Fetch default platform fee API call
const fetchDefaultPlatformFee = async () => {
  const token = localStorage.getItem("token")

  const url = `${BASE_URL}default-platformfee/` // 🔹 adjust endpoint if different
  const response = await axios.get(url, {
    headers: {
      "ngrok-skip-browser-warning": "true",
      Authorization: `token ${token}`,
      "Content-Type": "application/json",
    },
  })

  return response.data
}

// ✅ Custom hook to get default platform fee
const useGetDefaultPlatformFee = () => {
  return useQuery({
    queryKey: ["platformFee"], // cache key
    queryFn: fetchDefaultPlatformFee,
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}

export default useGetDefaultPlatformFee
