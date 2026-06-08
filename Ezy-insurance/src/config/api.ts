import axios from "axios";

export const baseAPI = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/",
    headers: {
        "Content-Type": "application/json",
    },
});

baseAPI.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error),
);

baseAPI.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem("token");
        }

        return Promise.reject(error);
    },
);