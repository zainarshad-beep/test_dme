import { useMutation } from "@tanstack/react-query";
import { BASE_URL } from "../config/config";

const assignLeadsToDME = async (data) => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${BASE_URL}prescriptions/assign/`, {
    method: "POST",
    headers: {
      "ngrok-skip-browser-warning": "true",
      "Content-Type": "application/json",
      Authorization: `token ${token}`,
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Assignment failed");
  }

  return response.json(); // or return a success message
};

const useAssignLeadsToDME = () => {
  return useMutation({
    mutationFn: assignLeadsToDME,
  });
};

export default useAssignLeadsToDME;
