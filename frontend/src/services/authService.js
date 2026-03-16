import axios from "axios";

const BASE = process.env.REACT_APP_BACKEND_URL;

export default {
  signup(name, password) {
    return axios.post(`${BASE}api/v1/auth/signup`, { name, password });
  },
  login(name, password) {
    return axios.post(`${BASE}api/v1/auth/login`, { name, password });
  },
};
