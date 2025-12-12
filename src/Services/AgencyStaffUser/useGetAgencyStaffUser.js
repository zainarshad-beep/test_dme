import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";

const fetchStaffUsers = async ({ queryKey }) => {
  const [_key, params] = queryKey;
  const token = localStorage.getItem("token");

  const response = await axios.get(`${BASE_URL}sub/dfc/`, {
    headers: {
      Authorization: `Token ${token}`,
      "Content-Type": "application/json",
      "ngrok-skip-browser-warning": "true",
    },
    params, // <-- 👈 pass query params here (like { added_by_dfc: 3 })
  });

  return response.data;
};

export const useGetAgencyStaffUser = () => {
  const detail = JSON.parse(localStorage.getItem("detail"));

  if (!detail || !detail.id) {
    throw new Error("id is required.");
  }
  const queryParams = {};

  //   if (detail?.is_admin) {
  //     queryParams.admin_id = detail.id;
  //   }
  if (detail?.is_dfc) {
    queryParams.dfc_id = detail.id;
  }
  //   if (detail?.is_dme) {
  //     queryParams.dme_id = detail.id;
  //   }

  const { data, isLoading, isError, status } = useQuery({
    queryKey: ["GETALLSTAFFUSER", queryParams], // 👈 key includes params for caching
    queryFn: fetchStaffUsers,
  });

  return { data, isLoading, status, isError };
};

export default useGetAgencyStaffUser;
