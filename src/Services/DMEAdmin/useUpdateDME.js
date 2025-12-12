import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";
import { Navigate, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
// API endpoint for updating DME user
const updateUser = async ({ id, data }) => {
  const detail = JSON.parse(localStorage.getItem("detail"));
  const token = localStorage.getItem("token");

  if (!detail || !detail.id) {
    throw new Error("admin id is required.");
  }
  data.append("admin_id", detail.id);
  const url = `${BASE_URL}dme-users/${id}/`; // Use ID for updating a specific user
  const response = await axios.put(url, data, {
    headers: {
      "ngrok-skip-browser-warning": "true",
      Authorization: `token ${token}`,
    },
  });
  return response.data;
};

const useUpdateDME = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { mutate, isLoading, isError } = useMutation({
    mutationFn: (payload) => updateUser(payload),
    onSuccess: (res) => {
      queryClient.invalidateQueries(["GetAllDMEUsers"]); // Update to correct query key
      navigate("/admin/dme-agency");
      toast.success("DME Agency updated successfully:", res);
    },
    onError: (err) => {
      console.error("Error updating DME Agency:", err);
    },
  });

  return {
    updateMutate: mutate, // Rename properly to match your handleSubmit usage
    loading: isLoading,
    error: isError ? "Error updating DME Agency" : null,
  };
};

export default useUpdateDME;
