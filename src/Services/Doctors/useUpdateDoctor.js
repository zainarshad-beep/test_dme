import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

// Update doctor function
const updateDoctor = async ({ id, formData }) => {
  const token = localStorage.getItem("token");

  if (!id) {
    throw new Error("Doctor ID is required.");
  }

  const url = `${BASE_URL}active-doctors/${id}/`; // Endpoint for updating a doctor
  const response = await axios.put(url, formData, {
    headers: {
      "ngrok-skip-browser-warning": "true",
      Authorization: `token ${token}`,
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

// Custom hook for updating doctor
const useUpdateDoctor = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const detail = JSON.parse(localStorage.getItem("detail"));

  return useMutation({
    mutationFn: ({ id, formData }) => updateDoctor({ id, formData }),
    onSuccess: () => {
      queryClient.invalidateQueries(["doctors"]);
     toast.success("Practice/Clinic Updated successfully!");
      // navigate("/admin/doctors"); // ✅ fixed redirect
      navigate(
        detail?.is_admin
          ? `/admin/doctors`
          : `/superadmin/doctors`
      )    },
    onError: (err) => {
      // console.error("Error updating doctor:", err);
    },
  });
};

export default useUpdateDoctor;
