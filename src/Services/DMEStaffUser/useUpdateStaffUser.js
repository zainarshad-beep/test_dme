import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";

const useUpdateStaffUser = (id, onSuccessCallback) => {
  return useMutation({
    mutationFn: async (formData) => {
      const detail = JSON.parse(localStorage.getItem("detail"));
      const token = localStorage.getItem("token");

      if (!detail || !detail.id) {
        throw new Error("id is required.");
      }

      if (detail?.is_dme) {
        formData.append("main_dme", detail.id);
      }

      const response = await axios.put(`${BASE_URL}staffuser/${id}/`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Token ${token}`,
        },
      });
      return response.data;
    },
    onSuccess: onSuccessCallback,
    onError: (error) => {
      console.error("Update failed:", error.response?.data || error.message);
    },
  });
};

export default useUpdateStaffUser;
