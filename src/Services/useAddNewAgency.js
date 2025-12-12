import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../config/config";

const addAgencyUser = async (formData) => {
  const token = localStorage.getItem("token");
  

  const url = `${BASE_URL}dfc-admin/`;
  const response = await axios.post(url, formData, {
    headers: {
      "ngrok-skip-browser-warning": "true",
      "Content-Type": "multipart/form-data",
      Authorization: `token ${token}`,
    },
  });
  return response.data;
};

const useAddNewAgency = (onSuccess, onError) => {
  const queryClient = useQueryClient();

  const { mutate, isLoading, isError, error, isSuccess, data } = useMutation({
    mutationFn: addAgencyUser,
    onError: (err) => {
      if (onError) onError(err);
    },
    onSuccess: (data) => {
      // Invalidate agencies list so it refetches
      queryClient.invalidateQueries(["all-agencies"]);

      if (onSuccess) onSuccess(data);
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

export default useAddNewAgency;
