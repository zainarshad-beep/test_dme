import { useEffect, useState } from "react";
import axios from "axios";
import { BASE_URL } from "../config/config";

const useGetAllStatesCities = () => {
  const [stateCities, setStateCities] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchStatesCities = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setError(new Error("No auth token found"));
        setLoading(false);
        return;
      }

      try {
        const url = `${BASE_URL}api/states/cities/`;
        const response = await axios.get(url, {
          headers: {
            "ngrok-skip-browser-warning": "true",
            Authorization: `token ${token}`,
          },
        });
        setStateCities(response.data?.usa_states_and_cities || []);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchStatesCities();
  }, []);

  return { stateCities, error, loading };
};

export default useGetAllStatesCities;
