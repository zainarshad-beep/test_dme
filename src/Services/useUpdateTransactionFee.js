import { useMutation, useQueryClient } from "@tanstack/react-query"
import axios from "axios"
import toast from "react-hot-toast"
import { BASE_URL } from "../config/config"

// ✅ Update transaction fee API call
const updateTransactionFee = async (feeValue) => {
  const token = localStorage.getItem("token")

  const url = `${BASE_URL}transaction-fee/`
  const response = await axios.post(
    url,
    { transaction_fee_per: feeValue }, // 👈 required shape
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

// ✅ Custom hook for updating transaction fee
const useUpdateTransactionFee = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (feeValue) => updateTransactionFee(feeValue),
    onSuccess: () => {
      queryClient.invalidateQueries(["transactionFee"]) // refresh cached data
      toast.success("Transaction Fee updated successfully!")
    },
    onError: (err) => {
      const message =
        err.response?.data?.message || "Failed to update transaction fee"
      toast.error(message)
    },
  })
}

export default useUpdateTransactionFee
