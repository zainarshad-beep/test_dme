import axios from "axios";
import { BASE_URL } from "../config/config";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Navigate } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

// Update DME user function
const updateDMEUser = async ({ id, data }) => {
  const detail = JSON.parse(localStorage.getItem("detail"));
  const token = localStorage.getItem("token");

  if (!detail || !detail.id) {
    throw new Error("dfc_id is required.");
  }
  data.append("dfc_user_id", detail.id);
  const url = `${BASE_URL}dme-users/${id}/`; // Use ID for updating a specific user
  const response = await axios.put(url, data, {
    headers: {
      "Content-Type": "multipart/form-data", // Handle file uploads
      Authorization: `token ${token}`,
    },
  });
  return response.data;
};

const useUpdateDMEUser = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { mutate, isLoading, isError } = useMutation({
    mutationFn: (payload) => updateDMEUser(payload),
    onSuccess: (res) => {
      queryClient.invalidateQueries(["dme-users"]); // Update to correct query key
      navigate("/agency/dme-agency");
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

export default useUpdateDMEUser;
