import axios from "axios";
import { BASE_URL } from "../../config/config";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";

// Update DME user function
const updateAgency = async ({ id, data }) => {
  // Add dfc_user_id to the payload
  if (data instanceof FormData) {
    data.append("id", id);
  }
  const token = localStorage.getItem("token");
  const config = {
    headers: {
      Authorization: `token ${token}`,
      "ngrok-skip-browser-warning": "true",
    },
  };
  const response = await axios.put(`${BASE_URL}dfc-admin/`, data, config);


  return response.data;
};

const useUpdateAgency = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { mutate, isLoading, isError } = useMutation({
    mutationFn: (payload) => updateAgency(payload),

    onSuccess: (res) => {
      queryClient.invalidateQueries(["all-agencies"]);
      navigate("/admin/agencies");
      // toast.success("Agency User updated successfully");
    },
    onError: (err) => {
      toast.error("Error updating Agency User");
    },
  });

  return {
    updateMutate: mutate,
    loading: isLoading,
    error: isError ? "Error updating Agency user" : null,
  };
};

export default useUpdateAgency;

// import { useState } from "react";
// import axios from "axios";
// import { BASE_URL } from "../../config/config";

// const useUpdateAgency = () => {
//   const [isLoading, setIsLoading] = useState(false);
//   const [error, setError] = useState(null);

//   const updateAgency = async (id, userData) => {
//     setIsLoading(true);
//     setError(null);
//     try {
//       // Send the update request with the ID and the formData
//       const response = await axios.put(
//         `${BASE_URL}dfc-admin/`,
//         { id, ...userData } // Merge id with the userData
//       );
//       return response.data;
//     } catch (err) {
//       setError(err.message || "An error occurred");
//       throw err; // Rethrow the error for component to handle
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return { updateAgency, isLoading, error };
// };

// export default useUpdateAgency;
