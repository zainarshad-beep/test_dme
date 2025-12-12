import axios from "axios";
import { BASE_URL } from "../config/config";
import { toast } from "react-hot-toast";

export const uploadPrescriptionBulk = async (file) => {
  const detail = JSON.parse(localStorage.getItem("detail"));
  const token = localStorage.getItem("token");

  if (!detail || !detail.id) {
    throw new Error("DFC ID is missing from localStorage.");
  }

  const formData = new FormData();
  formData.append("dfc_id", detail.id);
  formData.append("file", file);

  const response = await axios.post(`${BASE_URL}dfc-bulk-pres/`, formData, {
    headers: {
      "ngrok-skip-browser-warning": "true",
      "Content-Type": "multipart/form-data",
      Authorization: `token ${token}`,
    },
  });

  toast.success("File uploaded successfully!");
  return response.data;
};

export default uploadPrescriptionBulk;
