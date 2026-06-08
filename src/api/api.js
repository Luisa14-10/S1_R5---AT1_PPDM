import axios from "axios";

const api = axios.create({
  baseURL: "http://10.87.169.69:8080",
  timeout: 10000,
});
export default api;
