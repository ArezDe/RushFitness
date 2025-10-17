import express from "express";
import {
  UserLogin,
  UserRegister,
  addWorkout,
  getUserDashboard,
  getWorkoutsByDate,
  getUserProfile,  // Added function for getting user profile
  updateUserProfile,
  uploadMiddleware, // Added function for updating user profile
} from "../controllers/User.js";
import { verifyToken } from "../middleware/verifyToken.js";


const router = express.Router();

// Authentication routes
router.post("/signup", UserRegister);
router.post("/signin", UserLogin);

// Dashboard and workouts
router.get("/dashboard", verifyToken, getUserDashboard);
router.get("/workout", verifyToken, getWorkoutsByDate);
router.post("/workout", verifyToken, addWorkout);

router.get("/profile", verifyToken, getUserProfile);
router.put("/profile", verifyToken, uploadMiddleware, updateUserProfile); 

export default router;
