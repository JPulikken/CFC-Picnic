import axios from "axios";

export const api = axios.create({
  baseURL: "https://find-family-api.onrender.com",
  headers: {
    "Content-Type": "application/json",
  },
});
