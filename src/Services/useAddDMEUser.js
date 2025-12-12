import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../config/config";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const addDMEUser = async (formData) => {
  const token = localStorage.getItem("token");
  const detail = JSON.parse(localStorage.getItem("detail"));
  if (!detail || !detail.id) {
    throw new Error("DFC ID is missing from localStorage.");
  }
  formData.append("dfc_user_id", detail.id);

  const url = `${BASE_URL}dme-users/`;
  const response = await axios.post(url, formData, {
    headers: {
      "ngrok-skip-browser-warning": "true",
      Authorization: `token ${token}`,
    },
  });
  return response.data;
};

const useAddDMEUser = (onSuccess) => {
  const navigate = useNavigate();
  const { mutate, isLoading, isError, error, isSuccess, data } = useMutation({
    mutationFn: addDMEUser,
    onError: (err) => {
      toast.error("An error occurred while submitting the form.");
    },
    onSuccess: (data) => {
      if (onSuccess) onSuccess(data);
      toast.success(data?.message);
      navigate("/agency/dme-agency");
    },
  });

  return {
    mutate,
    isLoading,
    isError,
    error,
    isSuccess,
    data,
  };
};

export default useAddDMEUser;
