import axios from "axios";
import { BASE_URL } from "../../config/config";
import { useQuery } from "@tanstack/react-query";

// Fetch category data by ID
const fetchProduct = async (id) => {
  const token = localStorage.getItem("token");
  const url = `${BASE_URL}products/${id}/`;
  const response = await axios.get(url, {
    headers: {
      Authorization: `Token ${token}`,
      "Content-Type": "application/json",
      "ngrok-skip-browser-warning": "true", // Ensure to bypass ngrok warning if using ngrok
    },
  });
  return response.data;
};

// Custom hook to get single category data
export const useGetSingleProduct = (id) => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["singleProduct", id],
    queryFn: () => fetchProduct(id),
  });
  return { data, isLoading, isError };
};

export default useGetSingleProduct;
