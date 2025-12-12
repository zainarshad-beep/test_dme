import axios from "axios";
import { BASE_URL } from "../config/config";

const LOGOUT_API = `${BASE_URL}logout/`;

export const logoutUser = async (token) => {
  try {
    const response = await axios.post(
      LOGOUT_API,
      { token },
      {
        headers: {
          "ngrok-skip-browser-warning": "true",
          Authorization: `token ${token}`,
        },
      }
    );
    return response?.data;
  } catch (error) {
    throw error.response?.data || { message: "Logout failed" };
  }
};
