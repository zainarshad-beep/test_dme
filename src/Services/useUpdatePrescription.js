// src/Services/useUpdatePrescription.js
import { useMutation, useQueryClient } from "@tanstack/react-query"
import axios from "axios"
import { BASE_URL } from "../config/config"
import toast from "react-hot-toast"

// ✅ API function to update prescription
const updatePrescription = async ({ id, formData }) => {
  const token = localStorage.getItem("token")


  const response = await axios.patch(`${BASE_URL}update-prescription/${id}/`, formData, {
    headers: {
      Authorization: `token ${token}`,
    },
  })

  return response.data
}

// ✅ Custom hook
export default function useUpdatePrescription() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updatePrescription,
    onSuccess: (data) => {
      toast.success("Prescription updated successfully ✅")
      // invalidate relevant queries if you fetch prescriptions elsewhere
      queryClient.invalidateQueries(["prescriptions"])
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to update prescription ❌")
    },
  })
}
