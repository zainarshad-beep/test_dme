// hooks/useUpdateAgencyStatus.js
import { useMutation, useQueryClient } from "@tanstack/react-query"; // ✅ import useQueryClient
import axios from "axios";
import { BASE_URL } from "../../config/config";
import toast from "react-hot-toast";

const useUpdateAgencyStatus = (onSuccessCallback) => {
  const queryClient = useQueryClient(); // ✅ get the client instance

  return useMutation({
    mutationFn: async ({ id, is_active }) => {
      const token = localStorage.getItem("token");

      const response = await axios.put(
        `${BASE_URL}sub/dfc/${id}/`,
        { is_active },
        {
          headers: {
            Authorization: `Token ${token}`,
          },
        }
      );
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(`${data?.message || "Status updated"}`);
      queryClient.invalidateQueries({ queryKey: ["GETALLSTAFFUSER"] }); // ✅ this now works
      if (onSuccessCallback) onSuccessCallback(data);
    },
    onError: (error) => {
      toast.error("Failed to update status.");
    },
  });
};

export default useUpdateAgencyStatus;
