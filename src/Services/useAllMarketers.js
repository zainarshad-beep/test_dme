import { useState, useEffect } from "react";
import axios from "axios";

const useAllMarketers = () => {
  const [marketers, setMarketers] = useState([]);
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchMarketers = async () => {
      try {
        const response = await axios.get("/api/marketers", {
          headers: {
            "ngrok-skip-browser-warning": "true",
            Authorization: `token ${token}`,
          },
        }); // Replace with your API endpoint
        setMarketers(response.data);
      } catch (error) {
        console.error("Error fetching marketers:", error);
      }
    };

    fetchMarketers();
  }, []);

  return { marketers };
};

export default useAllMarketers;
