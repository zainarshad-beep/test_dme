import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../config/config";
import { toast } from "react-hot-toast";

const AddPaymentCard = async (formData) => {
  const detail = JSON.parse(localStorage.getItem("detail"));
  const token = localStorage.getItem("token");

  if (!detail || !detail.id) {
    throw new Error("User detail is required.");
  }

  const payload = {
    ...formData,
  };

  if (detail.is_dfc) {
    payload.dfc = detail.id;
  } else if (detail.is_dme) {
    payload.dmeuser = detail.id;
  }

  // Step 1: Create Customer Profile
  const customerProfileUrl = `${BASE_URL}create-customer-profile/`;
  const customerResponse = await axios.post(customerProfileUrl, JSON.stringify(payload), {
    headers: {
      "Content-Type": "application/json",
      Authorization: `token ${token}`,
    },
  });

  const customerData = customerResponse.data;

  if (!customerData.status) {
    throw new Error(customerData.message || "Customer profile creation failed");
  }

  // ✅ If card was already added with customer profile, skip second request
  if (customerData.payment_profile_id) {
    return {
      message: "Card already added successfully!",
      customerProfile: customerData,
      paymentProfile: {
        status: true,
        message: "Skipped second API — card already exists.",
      },
    };
  }

  // Step 2: Create Payment Profile
  const paymentPayload = {
    ...payload,
    customer_profile_id: customerData.customer_profile_id,
  };

  const paymentProfileUrl = `${BASE_URL}create-payment-profile/`;
  const paymentResponse = await axios.post(paymentProfileUrl, JSON.stringify(paymentPayload), {
    headers: {
      "Content-Type": "application/json",
      Authorization: `token ${token}`,
    },
  });

  const paymentData = paymentResponse.data;

  if (!paymentData.status) {
    throw new Error(paymentData.message || "Payment profile creation failed");
  }

  return {
    customerProfile: customerData,
    paymentProfile: paymentData,
    message: "Card added successfully!",
  };
};

const useADDPAYMENTCARD = (onSuccess, onError) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: AddPaymentCard,
    onSuccess: (data) => {
      toast.success(data.message || "Card added successfully!");
      if (onSuccess) onSuccess(data);

      // ✅ Invalidate and re-fetch payment cards
      const detail = JSON.parse(localStorage.getItem("detail"));
      const key = detail?.is_admin
        ? "admin"
        : detail?.is_dfc
        ? "dfc"
        : detail?.is_dme
        ? "dmeuser"
        : null;

      if (key && detail?.id) {
        queryClient.invalidateQueries(["payment-cards", key, detail.id]);
      }
    },
    onError: (err) => {
      toast.error(err.message || "Failed to add card");
      if (onError) onError(err);
    },
  });
};

export default useADDPAYMENTCARD;
