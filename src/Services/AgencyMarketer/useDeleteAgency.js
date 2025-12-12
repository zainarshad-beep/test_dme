import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";

// Function to delete an Agency Marketer by ID (pk or any identifier)
const deleteAgencyMarketer = async (id) => {
  const token = localStorage.getItem("token");

  const url = `${BASE_URL}dfc-admin/?id=${id}`;
  return axios.delete(url, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `token ${token}`,
    },
  });
};

// Custom hook for deleting an Agency Marketer
export const useDeleteAgencyMarketer = () => {
  const queryClient = useQueryClient();

  const { mutate, isLoading, isError } = useMutation({
    mutationFn: (id) => deleteAgencyMarketer(id),
    onSuccess: () => {
      // Invalidate or refetch the Agency Marketers list after successful deletion
      queryClient.invalidateQueries("agencyMarketers");
    },
    onError: (err) => {
      console.error("Error deleting Agency Marketer:", err);
    },
  });

  return { mutate, isLoading, isError };
};
