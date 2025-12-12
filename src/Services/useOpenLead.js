import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { BASE_URL } from "../config/config";

const makeOpenLead = async ({ id }) => {
  const token = localStorage.getItem("token");
  const response = await axios.post(
    `${BASE_URL}prescriptions/${id}/unassign/`,
    {}, // request body (empty if not required)
    {
      headers: {
        Authorization: `token ${token}`,
        "ngrok-skip-browser-warning": "true", // optional
      },
    }
  );
  return response.data;
};


const useMakeOpenLead = () => {

  return useMutation({
    mutationFn: (id) => makeOpenLead({ id }),
  });
};

export default useMakeOpenLead;
