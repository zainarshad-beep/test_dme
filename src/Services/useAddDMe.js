import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../config/config";
import toast from "react-hot-toast";

const addDMEUser = async (formData) => {
  const storedData = localStorage.getItem("data");
  const parsedData = JSON.parse(storedData);
  const adminId = parsedData?.id;
  const dfcId = parsedData?.dfc_id;
  const token = localStorage.getItem("token");

  // Append admin_id and dfc_id to FormData
  formData.append("admin_id", adminId);
  if (dfcId) {
    formData.append("dfc_id", dfcId);
  }

  const response = await axios.post(`${BASE_URL}dme-users/`, formData, {
    headers: {
      "ngrok-skip-browser-warning": "true",
      Authorization: `token ${token}`,
    },
  });

  return response.data;
};

const useAddDMe = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addDMEUser,
    onSuccess: () => {
      toast.success("DME Agency added successfully!");
      queryClient.invalidateQueries(["GetAllDME"]);
    },
    onError: (error) => {
      toast.error(
        error.response?.data?.email[0] ||
          "Failed to add DME Agency"
      );
    },
  });
};

export default useAddDMe;
