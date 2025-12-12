import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";

const fetchSingleAdmin = async ({ queryKey }) => {
  const [_key, id] = queryKey;
  const token = localStorage.getItem("token");

  const response = await axios.get(`${BASE_URL}admins/${id}/`, {
    headers: {
      Authorization: `token ${token}`,
      "ngrok-skip-browser-warning": "true",
    },
  });

  // 👇 adapt this line based on actual structure
  return response.data?.data || response.data;
};

const useGetSingleAdmin = (id) => {
  const query = useQuery({
    queryKey: ["admin", id],
    queryFn: fetchSingleAdmin,
    enabled: !!id,
    refetchOnWindowFocus: false,
  });

  return {
    admin: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
  };
};

export default useGetSingleAdmin;
