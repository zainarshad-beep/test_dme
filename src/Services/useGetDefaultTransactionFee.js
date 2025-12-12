import { useQuery } from "@tanstack/react-query"
import axios from "axios"
import { BASE_URL } from "../config/config"

// ✅ Fetch transaction fee API call
const fetchDefaultTransactionFee = async () => {
  const token = localStorage.getItem("token")

  const url = `${BASE_URL}transaction-fee/`
  const response = await axios.get(url, {
    headers: {
      "ngrok-skip-browser-warning": "true",
      Authorization: `token ${token}`,
      "Content-Type": "application/json",
    },
  })

  return response.data
}

// ✅ Custom hook to get default transaction fee
const useGetDefaultTransactionFee = () => {
  return useQuery({
    queryKey: ["transactionFee"], // cache key
    queryFn: fetchDefaultTransactionFee,
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}

export default useGetDefaultTransactionFee
