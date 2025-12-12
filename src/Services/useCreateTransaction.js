import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../config/config";
import { toast } from "react-hot-toast";

const createTransaction = async (payload) => {
  const token = localStorage.getItem("token");

  const response = await axios.post(`${BASE_URL}create-transaction/`, payload, {
    headers: {
      Authorization: `Token ${token}`,
      "Content-Type": "application/json",
    },
  });

//   if (!response.data.status) {
//     throw new Error(response.data.message || "Transaction failed");
//   }

 return response.data; // ✅ return just the data

};

const useCreateTransaction = (onSuccess, onError) => {
  return useMutation({
    mutationFn: createTransaction,
    onSuccess: (data) => {
      if (data.status === true || data.status === "success") {
        localStorage.removeItem("leadId");
        toast.success("Transaction successful!");
        if (onSuccess) onSuccess(data);
      } else {
        toast.error(data.message || "Transaction failed");
        if (onError) onError(data);
      }
    },
    onError: (err) => {
      toast.error(err.response?.data.message || "Transaction failed");
      if (onError) onError(err);
    },
  });
};

export default useCreateTransaction;
