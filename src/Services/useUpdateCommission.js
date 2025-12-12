import { useMutation, useQueryClient } from "@tanstack/react-query"
import axios from "axios"
import toast from "react-hot-toast"
import { BASE_URL } from "../config/config"

// ✅ Update commission API call
const updateCommission = async (commissionValue) => {
  const token = localStorage.getItem("token")

  const url = `${BASE_URL}default-commission/`
  const response = await axios.post(
    url,
    { commission: commissionValue }, 
    {
      headers: {
        "ngrok-skip-browser-warning": "true",
        Authorization: `token ${token}`,
        "Content-Type": "application/json",
      },
    }
  )

  return response.data
}

// ✅ Custom hook for updating commission
const useUpdateCommission = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (commissionValue) => updateCommission(commissionValue),
    onSuccess: () => {
      queryClient.invalidateQueries(["commission"]) // refresh cached commission
      // toast.success("Commission updated successfully!")
    },
    onError: (err) => {
      const message =
        err.response?.data?.message || "Failed to update commission"
      toast.error(message)
    },
  })
}

export default useUpdateCommission
