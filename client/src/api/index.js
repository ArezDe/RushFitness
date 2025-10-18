import axios from "axios";

const API = axios.create({
  baseURL: process.env.REACT_APP_API_BASE_URL || "http://localhost:8080/api",
});

// User authentication
export const UserSignUp = async (data) => API.post("/user/signup", data);
export const UserSignIn = async (data) => API.post("/user/signin", data);

// Dashboard-related API calls
export const getDashboardDetails = async (token) =>
  API.get("/user/dashboard", {
    headers: { Authorization: `Bearer ${token}` },
  });

export const getWorkouts = async (token, date) => {
  const params = date ? { date } : {};
  return API.get("/user/workout", {
    headers: { Authorization: `Bearer ${token}` },
    params,
  });
};

export const addWorkout = async (token, data) =>
  API.post("/user/workout", data, {
    headers: { Authorization: `Bearer ${token}` },
  });

// Fetch user profile
export const getUser = async (token) =>
  API.get("/user/profile", {
    headers: { Authorization: `Bearer ${token}` },
  });

// Update user profile
export const updateUser = async (token, userData) =>
  API.put("/user/profile", userData, {
    headers: { Authorization: `Bearer ${token}` },
  });
