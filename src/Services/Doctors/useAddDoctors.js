import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { BASE_URL } from "../../config/config";

const addDoctor = async (doctorData) => {
  const token = localStorage.getItem("token");

  const formData = new FormData();
  Object.keys(doctorData).forEach((key) => {
    const value = doctorData[key];
    if (value !== null && value !== undefined && value !== "") {
      if (typeof value === "boolean") {
        formData.append(key, value ? "true" : "false");
      } else {
        formData.append(key, value);
      }
    }
  });

  const response = await axios.post(`${BASE_URL}active-doctors/`, formData, {
    headers: {
      "ngrok-skip-browser-warning": "true",
      Authorization: `token ${token}`,
    },
  });

  return response.data;
};

const useAddDoctor = (onSuccess) => {
  const detail = JSON.parse(localStorage.getItem("detail"));
  const navigate = useNavigate();

  const { mutate, isLoading, isError, error, isSuccess, data } = useMutation({
    mutationFn: addDoctor,
    onError: (err) => {
      // console.error("Add doctor error:", err);
      toast.error(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        "An error occurred while adding doctor."
      );
    },
    onSuccess: (data) => {
      if (onSuccess) onSuccess(data);
      toast.success(data?.message || "Practice/Clinic added successfully!");
      // navigate("/admin/doctors"); // ✅ fixed redirect
      navigate(
        detail?.is_admin
          ? `/admin/doctors`
          : `/superadmin/doctors`
      )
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

export default useAddDoctor;
