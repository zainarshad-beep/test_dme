import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../config/config";

const useGETPAYMENTCARDS = (userDetail, token) => {
  const userParamKey = userDetail?.is_admin
    ? "admin"
    : userDetail?.is_dfc
    ? "dfc"
    : userDetail?.is_dme
    ? "dmeuser"
    : null;

  return useQuery({
    queryKey: ["payment-cards", userParamKey, userDetail?.id],
    queryFn: async () => {
      const response = await axios.get(
        `${BASE_URL}get-payment-profiles/?${userParamKey}=${userDetail.id}`,
        {
          headers: {
            Authorization: `Token ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
        }
      );
      return response.data?.payment_profiles;
    },
    enabled: !!userDetail?.id && !!userParamKey && !!token,
    staleTime: Infinity,     // Prevents refetching unless manually triggered
    retry: false,            // Disable retry on failure
    refetchOnWindowFocus: false,  // Prevent auto-refetch on tab focus
  });
};

export default useGETPAYMENTCARDS;
