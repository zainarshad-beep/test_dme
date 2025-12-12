import { useState, useEffect } from "react";
import axios from "axios";
import { BASE_URL } from "../config/config";
import { useParams } from "react-router-dom";

const useLeadsDetail = () => {
  const { id } = useParams();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState([]);
  const token = localStorage.getItem("token");

  const getLeadsDetail = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await axios.post(
        `${BASE_URL}dfc/prescriptions/`,
        { dfc: id },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `token ${token}`,
          },
        }
      );
      setData(response);
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  // Call getLeadsDetail only once when the component mounts
  useEffect(() => {
    getLeadsDetail();
  }, [id]); // Dependency on id ensures it refetches if id changes

  return { data, isLoading, error };
};

export default useLeadsDetail;
