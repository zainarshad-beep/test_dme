import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";

// Fetch category data by ID
const fetchCategory = async (id) => {
  const token = localStorage.getItem("token");
  const url = `${BASE_URL}categories/${id}/`;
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
export const useGetSIngleCategory = (id) => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["singleCategory", id],
    queryFn: () => fetchCategory(id),
  });
  return { data, isLoading, isError };
};
