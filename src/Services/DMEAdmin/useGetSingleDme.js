import { useEffect, useState } from "react";
import axios from "axios";
import { BASE_URL } from "../../config/config";

const useGetSingleDme = (id) => {
  const [dmeUser, setDmeUser] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchDME = async () => {
      setLoading(true);
      try {
        const url = `${BASE_URL}dme-users/${id}/`;
        const response = await axios.get(url, {
          headers: {
            Authorization: `token ${token}`,
            "ngrok-skip-browser-warning": "true",
          },
        });
        setDmeUser(response.data);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchDME();
  }, [id]);

  return { dmeUser, error, loading };
};

export default useGetSingleDme;
