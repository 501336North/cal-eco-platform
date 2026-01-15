import axios from "axios";
import { ACCESS_TOKEN_LOCAL_STORAGE } from "../constants/common";

const http = axios.create({
  baseURL: process.env.REACT_APP_BACKEND_URL,
});

http.interceptors.request.use((config) => {
  const token = localStorage.getItem(ACCESS_TOKEN_LOCAL_STORAGE);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

http.interceptors.response.use(
  (config) => {
    return config;
  },
  (error) => {
    if (error.status === 401 || error.response?.status === 401) {
      localStorage.removeItem(ACCESS_TOKEN_LOCAL_STORAGE);
      // Navigate component cannot be used outside React render cycle
      // Use window.location for programmatic navigation from interceptors
      window.location.href = '/';
      return;
    }
    return Promise.reject(error);
  }
);

export const getApi = (url: string) => {
  return http.get(url).then((res) => res.data);
};

export const postApi = (url: string, data: any) => {
  return http.post(url, data).then((res) => res.data);
};

export const putApi = (url: string, data: any) => {
  return http.put(url, data).then((res) => res.data);
};
