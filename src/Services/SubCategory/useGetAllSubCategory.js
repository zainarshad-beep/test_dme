import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";

const fetchSubCategories = async () => {
  const [_key, params] = queryKey;
  const token = localStorage.getItem("token");
  const response = await axios.get(`${BASE_URL}sub-categories-admin/`, {
    headers: {
      Authorization: `Token ${token}`,
      "Content-Type": "application/json",
      "ngrok-skip-browser-warning": "true",
    },
    params, // <-- 👈 pass query params here (like { added_by_dfc: 3 })
  });
  return response.data; // You need to return the data
};

export const useGetAllSubCategory = () => {
  const detail = JSON.parse(localStorage.getItem("detail"));

  if (!detail || !detail.id) {
    throw new Error("id is required.");
  }
  const queryParams = {};

  if (detail?.is_admin) {
    queryParams.admin_id = detail.id;
  }
  if (detail?.is_dfc) {
    queryParams.dfc_id = detail.id;
  }

  const { data, isLoading, isError, status } = useQuery({
    queryKey: ["GETALLCATEGORY", queryParams], // 👈 key includes params for caching
    queryFn: fetchSubCategories,
  });

  return { data, isLoading, status, isError };
};

export default useGetAllSubCategory;
