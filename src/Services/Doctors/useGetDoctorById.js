import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "./../../config/config";

const fetchDoctorById = async (doctorId) => {
  const token = localStorage.getItem("token");

  const response = await axios.get(
    `${BASE_URL}active-doctors/${doctorId}/`, // GET single doctor by ID
    {
      headers: {
        "ngrok-skip-browser-warning": "true",
        Authorization: `token ${token}`,
      },
    }
  );

  return response.data; // return only data
};

export const useGetDoctorById = (doctorId) => {
  const {
    data: doctor,
    isLoading,
    isError,
    error,
    status,
  } = useQuery({
    queryKey: ["GetDoctorById", doctorId], // cache by doctorId
    queryFn: () => fetchDoctorById(doctorId),
    enabled: !!doctorId, // only run if doctorId is provided
  });

  return { data: doctor, isLoading, status, isError, error };
};

export default useGetDoctorById;
