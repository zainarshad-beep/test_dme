// Services/useDeletePaymentCard.js
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../config/config";

const useDeletePaymentCard = () => {
  const queryClient = useQueryClient();
  const token = localStorage.getItem("token");

  return useMutation({
    mutationFn: async ({ payment_profile_id, customer_profile_id }) => {
      const response = await axios.delete(`${BASE_URL}/delete-payment-profile/`, {
        headers: {
          Authorization: `Token ${token}`,
          "Content-Type": "application/json",
        },
        data: {
          payment_profile_id,
          customer_profile_id
        }
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payment-cards"] });
    },
  });
};

export default useDeletePaymentCard;
