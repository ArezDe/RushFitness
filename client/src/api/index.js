import axios from "axios";

const API = axios.create({
  baseURL: "https://fitnessapp-backend-at3n.onrender.com/api",
});

// User authentication
export const UserSignUp = async (data) => API.post("/user/signup", data);
export const UserSignIn = async (data) => API.post("/user/signin", data);

// Dashboard-related API calls
export const getDashboardDetails = async (token) =>
  API.get("/user/dashboard", {
    headers: { Authorization: `Bearer ${token}` },
  });

// FIXED: Match the exact backend route
export const getWorkouts = async (token, date) => {
  const params = date ? { date } : {};
  return API.get("/user/workout", {  // Changed to match your backend
    headers: { Authorization: `Bearer ${token}` },
    params
  });
};

// FIXED: Match the exact backend route  
export const addWorkout = async (token, data) =>
  API.post("/user/workout", data, {  // Changed to match your backend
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
