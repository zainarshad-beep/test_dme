import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../config/config";

const fetchCategories = async ({ queryKey }) => {
  const [_key, params] = queryKey;
  const token = localStorage.getItem("token");

  const response = await axios.get(`${BASE_URL}categories/`, {
    headers: {
      Authorization: `Token ${token}`,
      "Content-Type": "application/json",
      "ngrok-skip-browser-warning": "true",
    },
    params, // <-- 👈 pass query params here (like { added_by_dfc: 3 })
  });

  return response.data;
};

export const useGETALLCATEGORY = () => {
  const detail = JSON.parse(localStorage.getItem("detail"));

  if (!detail || !detail.id) {
    throw new Error("id is required.");
  }
  const queryParams = {};

  if (detail?.is_admin) {
    queryParams.admin_id = detail.id;
  }
  if (detail?.is_superadmin) {
    // queryParams.admin_id = detail.id;
  }
  if (detail?.is_dfc) {
    queryParams.dfc_id = detail.id;
  }
  if (detail?.is_dme) {
    queryParams.dme_id = detail.id;
  }

  
  const { data, isLoading, isError, status, refetch } = useQuery({
    queryKey: ["GETALLCATEGORY", queryParams],
    queryFn: fetchCategories,
  });

  return { data, isLoading, status, isError, refetch };
};

export default useGETALLCATEGORY;
