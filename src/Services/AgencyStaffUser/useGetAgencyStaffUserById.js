import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../../config/config";

const useGetAgencyStaffUserById = (id) => {
  return useQuery({
    queryKey: ["staffuser", id],
    queryFn: async () => {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${BASE_URL}sub/dfc/${id}/`, {
        headers: {
          Authorization: `Token ${token}`,
        },
      });
      return response.data;
    },
    enabled: !!id, // ensure it only runs if `id` exists
  });
};

export default useGetAgencyStaffUserById;
