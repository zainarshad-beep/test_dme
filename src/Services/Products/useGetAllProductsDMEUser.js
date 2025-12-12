import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";

// Function to fetch DME users' products
const fetchDMEUsersProduct = async () => {
  const storedDetail = JSON.parse(localStorage.getItem("detail"));
  const token = localStorage.getItem("token");

  if (!storedDetail?.is_superadmin) {
    const response = await axios.get(
      `${BASE_URL}products-admin/get-dme-products/`,
      {
        headers: {
          "Content-Type": "multipart/form-data",
          "ngrok-skip-browser-warning": "true",
          Authorization: `token ${token}`,
        },
      }
    );
    return response?.data || [];
  } else {
    return []; // Or throw error / handle as needed
  }
};

// Custom hook
export const useGetAllProductsDMEUser = () => {
  const {
    data: dmeUsersproduct = [],
    isLoading,
    isError,
    error,
    status,
    refetch,
  } = useQuery({
    queryKey: ["GetAllProductsDMEUser"],
    queryFn: fetchDMEUsersProduct,
    refetchOnWindowFocus: true,
  });

  return {
    dmeUsersproduct,
    isLoading,
    isError,
    error,
    status,
    refetchDmeUsersProducts: refetch,
  };
};

export default useGetAllProductsDMEUser;
