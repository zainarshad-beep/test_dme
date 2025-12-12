import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../config/config";

const fetchLeads = async ({ queryKey }) => {
  const [, viewType] = queryKey;
  const detail = JSON.parse(localStorage.getItem("detail"));
  const token = localStorage.getItem("token");

  if (!detail?.id) {
    throw new Error("dfc_id is required");
  }
  // if (detail.is_superadmin) {
  //   let typ = "";
  //   if (viewType === "all") {
  //     typ = "bulk";
  //   } else if (viewType === "assigned") {
  //     typ = "assigned";
  //   } else if (viewType === "sold") {
  //     typ = "sold";
  //   }
  //   const response = await axios.get(`${BASE_URL}leads/`, {
  //     params: { type: typ },
  //     headers: {
  //       Authorization: `token ${token}`,
  //     },
  //   });
  //   return response;
  // } else {
    const response = await axios.get(`${BASE_URL}dfc-bulk-pres/`, {
      params: {
        ...(detail?.is_admin && { admin_id: detail.id }),
        ...(detail?.is_superadmin && { admin_id: detail.id }),
        ...(detail?.is_dfc && { dfc_id: detail.id }),
        ...(detail?.is_dme && { dme_id: detail.id }),
        type: viewType,
      },
      headers: {
        Authorization: `token ${token}`,
        "ngrok-skip-browser-warning": "true",
      },
    });
    return response.data;
  // }
};

export const useGetAllLEADSAGENCY = (viewType) => {
  const {
    data: leads,
    isLoading,
    isError,
    error,
    refetch, // Now properly exposed
    status,
  } = useQuery({
    queryKey: ["GetAllLEADS", viewType], // Add viewType to query key
    queryFn: fetchLeads,
  });

  return {
    leads,
    isLoading,
    isError,
    error,
    status,
    refetch, // Include refetch in return
  };
};
