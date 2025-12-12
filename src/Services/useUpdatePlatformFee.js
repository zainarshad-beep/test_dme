import { useMutation, useQueryClient } from "@tanstack/react-query"
import axios from "axios"
import toast from "react-hot-toast"
import { BASE_URL } from "../config/config"

// ✅ Update platform fee API call
const updatePlatformFee = async (amountValue) => {
  const token = localStorage.getItem("token")

  const url = `${BASE_URL}default-platformfee/`
  const response = await axios.put(
    url,
    { amount: amountValue }, 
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

// ✅ Custom hook for updating platform fee
const useUpdatePlatformFee = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (amountValue) => updatePlatformFee(amountValue),
    onSuccess: () => {
      queryClient.invalidateQueries(["platformFee"]) // refresh cached platform fee
      toast.success("Platform Fee updated successfully!")
    },
    onError: (err) => {
      const message =
        err.response?.data?.message || "Failed to update platform fee"
      toast.error(message)
    },
  })
}

export default useUpdatePlatformFee
