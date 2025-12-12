import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";

const useUpdateAgencyStaffUser = (id, onSuccessCallback) => {
  return useMutation({
    mutationFn: async (formData) => {
      const detail = JSON.parse(localStorage.getItem("detail"));
      const token = localStorage.getItem("token");

      if (!detail || !detail.id) {
        throw new Error("id is required.");
      }

      if (detail?.is_dfc) {
        formData.append("main_dfc_id", detail.id);
      }

      const response = await axios.put(`${BASE_URL}/sub/dfc/${id}/`, formData, {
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

export default useUpdateAgencyStaffUser;
