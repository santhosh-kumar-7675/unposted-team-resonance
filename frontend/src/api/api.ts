import axios from "axios";

const apiEndpoint = import.meta.env.VITE_API_BASE_URL;

const Axios = axios.create({
  baseURL: apiEndpoint,
});

export default Axios;
