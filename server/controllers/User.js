import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { createError } from "../error.js";
import User from "../models/User.js";
import Workout from "../models/Workout.js";
import multer from "multer";
import fs from "fs";
import path from "path";

dotenv.config();

// MET (Metabolic Equivalent of Task) values for different activities
const MET_VALUES = {
  // Cardio exercises
  "Running": {
    "light": 7,      // 5 mph (12 min/mile)
    "moderate": 11.5, // 6 mph (10 min/mile)
    "vigorous": 16    // 10 mph (6 min/mile)
  },
  "Cycling": {
    "light": 4,      // leisure, 5.5 mph
    "moderate": 8,    // 12-13.9 mph
    "vigorous": 14    // 16-19 mph
  },
  "Swimming": {
    "light": 5.8,    // leisurely
    "moderate": 8.3,  // moderate effort
    "vigorous": 10    // fast, vigorous effort
  },
  "Jump Rope": {
    "moderate": 11,   // general
    "vigorous": 12.3  // fast
  },
  "Rowing": {
    "moderate": 7,    // moderate effort
    "vigorous": 12    // vigorous effort
  },
  "Elliptical": {
    "moderate": 5,    // moderate effort
    "vigorous": 7.5   // vigorous effort
  },
  "Stair Climber": {
    "moderate": 8,    // general
    "vigorous": 11    // fast pace
  },
  "Walking": {
    "light": 3.5,     // 2.5 mph
    "moderate": 4.3,  // 3.5 mph
    "vigorous": 5     // 4.5 mph
  },
  "Hiking": {
    "moderate": 6,    // general
    "vigorous": 7.5   // steep incline
  },

  // Strength training exercises
  "Bench Press": {
    "moderate": 3.5,
    "vigorous": 6
  },
  "Squats": {
    "moderate": 5,
    "vigorous": 8
  },
  "Deadlifts": {
    "moderate": 6,
    "vigorous": 9
  },
  "Shoulder Press": {
    "moderate": 3.5,
    "vigorous": 6
  },
  "Bicep Curls": {
    "moderate": 3,
    "vigorous": 4.5
  },
  "Tricep Extensions": {
    "moderate": 3,
    "vigorous": 4.5
  },
  "Pull-ups": {
    "moderate": 8,
    "vigorous": 10
  },
  "Push-ups": {
    "moderate": 8,
    "vigorous": 10
  },
  "Lunges": {
    "moderate": 5,
    "vigorous": 7.5
  },
  "Leg Press": {
    "moderate": 4,
    "vigorous": 6
  },

  // HIIT exercises
  "Burpees": {
    "vigorous": 10
  },
  "Mountain Climbers": {
    "vigorous": 9
  },
  "Jump Squats": {
    "vigorous": 10
  },
  "High Knees": {
    "vigorous": 9
  },
  "Box Jumps": {
    "vigorous": 11
  },
  "Battle Ropes": {
    "vigorous": 9
  },
  "Kettlebell Swings": {
    "vigorous": 10
  },

  // Yoga
  "Vinyasa Flow": {
    "moderate": 4,
    "vigorous": 6
  },
  "Hatha Yoga": {
    "light": 2.5,
    "moderate": 3
  },
  "Power Yoga": {
    "moderate": 4,
    "vigorous": 6
  },
  "Yin Yoga": {
    "light": 1.5
  },
  "Ashtanga": {
    "vigorous": 6
  },
  "Hot Yoga": {
    "moderate": 4,
    "vigorous": 6
  },

  // Sports
  "Basketball": {
    "moderate": 6,
    "vigorous": 8
  },
  "Soccer": {
    "moderate": 7,
    "vigorous": 10
  },
  "Tennis": {
    "moderate": 5,
    "vigorous": 7.5
  },
  "Volleyball": {
    "moderate": 4,
    "vigorous": 6
  },
  "Badminton": {
    "moderate": 5.5,
    "vigorous": 7
  },
  "Boxing": {
    "moderate": 8,
    "vigorous": 12
  },
  "Martial Arts": {
    "moderate": 8,
    "vigorous": 12
  }
};

// Default MET values for categories (used when specific exercise not found)
const DEFAULT_CATEGORY_MET = {
  "cardio": 8,
  "strength": 5,
  "hiit": 10,
  "yoga": 3,
  "sports": 7
};

// Your existing functions (UserRegister, UserLogin, etc.) remain the same
export const UserRegister = async (req, res, next) => {
  try {
    const { email, password, name, img } = req.body;

    // Check if the email is in use
    const existingUser = await User.findOne({ email }).exec();
    if (existingUser) {
      return next(createError(409, "Email is already in use."));
    }

    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);

    const user = new User({
      name,
      email,
      password: hashedPassword,
      img,
    });
    const createdUser = await user.save();
    const token = jwt.sign({ id: createdUser._id }, process.env.JWT, {
      expiresIn: "9999 years",
    });
    return res.status(200).json({ token, user });
  } catch (error) {
    return next(error);
  }
};

export const UserLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email });
    // Check if user exists
    if (!user) {
      return next(createError(404, "User not found"));
    }
    console.log(user);
    // Check if password is correct
    const isPasswordCorrect = await bcrypt.compareSync(password, user.password);
    if (!isPasswordCorrect) {
      return next(createError(403, "Incorrect password"));
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT, {
      expiresIn: "9999 years",
    });

    return res.status(200).json({ token, user });
  } catch (error) {
    return next(error);
  }
};

export const getUserDashboard = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    const user = await User.findById(userId);
    if (!user) {
      return next(createError(404, "User not found"));
    }

    const currentDateFormatted = new Date();
    const startToday = new Date(
      currentDateFormatted.getFullYear(),
      currentDateFormatted.getMonth(),
      currentDateFormatted.getDate()
    );
    const endToday = new Date(
      currentDateFormatted.getFullYear(),
      currentDateFormatted.getMonth(),
      currentDateFormatted.getDate() + 1
    );

    //calculte total calories burnt
    const totalCaloriesBurnt = await Workout.aggregate([
      { $match: { user: user._id, date: { $gte: startToday, $lt: endToday } } },
      {
        $group: {
          _id: null,
          totalCaloriesBurnt: { $sum: "$caloriesBurned" },
        },
      },
    ]);

    //Calculate total no of workouts
    const totalWorkouts = await Workout.countDocuments({
      user: userId,
      date: { $gte: startToday, $lt: endToday },
    });

    //Calculate average calories burnt per workout
    const avgCaloriesBurntPerWorkout =
      totalCaloriesBurnt.length > 0
        ? totalCaloriesBurnt[0].totalCaloriesBurnt / totalWorkouts
        : 0;

    // Fetch category of workouts
    const categoryCalories = await Workout.aggregate([
      { $match: { user: user._id, date: { $gte: startToday, $lt: endToday } } },
      {
        $group: {
          _id: "$category",
          totalCaloriesBurnt: { $sum: "$caloriesBurned" },
        },
      },
    ]);

    //Format category data for pie chart

    const pieChartData = categoryCalories.map((category, index) => ({
      id: index,
      value: category.totalCaloriesBurnt,
      label: category._id,
    }));

    const weeks = [];
    const caloriesBurnt = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(
        currentDateFormatted.getTime() - i * 24 * 60 * 60 * 1000
      );
      weeks.push(`${date.getDate()}th`);

      const startOfDay = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate()
      );
      const endOfDay = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate() + 1
      );

      const weekData = await Workout.aggregate([
        {
          $match: {
            user: user._id,
            date: { $gte: startOfDay, $lt: endOfDay },
          },
        },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
            totalCaloriesBurnt: { $sum: "$caloriesBurned" },
          },
        },
        {
          $sort: { _id: 1 }, // Sort by date in ascending order
        },
      ]);

      caloriesBurnt.push(
        weekData[0]?.totalCaloriesBurnt ? weekData[0]?.totalCaloriesBurnt : 0
      );
    }

    return res.status(200).json({
      totalCaloriesBurnt:
        totalCaloriesBurnt.length > 0
          ? totalCaloriesBurnt[0].totalCaloriesBurnt
          : 0,
      totalWorkouts: totalWorkouts,
      avgCaloriesBurntPerWorkout: avgCaloriesBurntPerWorkout,
      totalWeeksCaloriesBurnt: {
        weeks: weeks,
        caloriesBurned: caloriesBurnt,
      },
      pieChartData: pieChartData,
    });
  } catch (err) {
    next(err);
  }
};

export const getWorkoutsByDate = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userId = req.user.id; // Ensure user ID comes from the token
    const user = await User.findById(userId);

    if (!user) {
      return next(createError(404, "User not found"));
    }

    let date = req.query.date ? new Date(req.query.date) : new Date();
    const startOfDay = new Date(date.setHours(0, 0, 0, 0));
    const endOfDay = new Date(date.setHours(23, 59, 59, 999));

    const todaysWorkouts = await Workout.find({
      user: userId,
      date: { $gte: startOfDay, $lt: endOfDay },
    });

    const totalCaloriesBurnt = todaysWorkouts.reduce(
      (total, workout) => total + workout.caloriesBurned,
      0
    );

    return res.status(200).json({ todaysWorkouts, totalCaloriesBurnt });
  } catch (err) {
    next(err);
  }
};

export const addWorkout = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    const { workoutString } = req.body;
    
    if (!workoutString) {
      return next(createError(400, "Workout string is missing"));
    }

    // Get user data for accurate calorie calculation
    const user = await User.findById(userId);
    if (!user) {
      return next(createError(404, "User not found"));
    }

    // Split workoutString into lines
    const eachworkout = workoutString.split(";").map((line) => line.trim());
    // Check if any workouts start with "#" to indicate categories
    const categories = eachworkout.filter((line) => line.startsWith("#"));
    if (categories.length === 0) {
      return next(createError(400, "No categories found in workout string"));
    }

    const parsedWorkouts = [];
    let currentCategory = "";
    let count = 0;

    // Loop through each line to parse workout details
    await eachworkout.forEach((line) => {
      count++;
      if (line.startsWith("#")) {
        const parts = line?.split("\n").map((part) => part.trim());
        console.log(parts);
        if (parts.length < 5) {
          return next(
            createError(400, `Workout string is missing for ${count}th workout`)
          );
        }

        // Update current category
        currentCategory = parts[0].substring(1).trim();
        // Extract workout details
        const workoutDetails = parseWorkoutLine(parts);
        if (workoutDetails == null) {
          return next(createError(400, "Please enter in proper format "));
        }

        if (workoutDetails) {
          // Add category to workout details
          workoutDetails.category = currentCategory;
          parsedWorkouts.push(workoutDetails);
        }
      } else {
        return next(
          createError(400, `Workout string is missing for ${count}th workout`)
        );
      }
    });

    // Calculate calories burnt for each workout using user's weight
    const workoutPromises = parsedWorkouts.map(async (workout) => {
      workout.caloriesBurned = parseFloat(
        calculateCaloriesBurnt(workout, user.weight || 70) // Default to 70kg if user weight not set
      );
      return await Workout.create({ ...workout, user: userId });
    });

    await Promise.all(workoutPromises);

    return res.status(201).json({
      message: "Workouts added successfully",
      workouts: parsedWorkouts,
    });
  } catch (err) {
    next(err);
  }
};

// Function to parse workout details from a line
const parseWorkoutLine = (parts) => {
  const details = {};
  console.log("Parsing parts:", parts);
  
  if (parts.length >= 5) {
    try {
      details.workoutName = parts[1].substring(1).trim();
      
      // Parse sets and reps - handle multiple formats
      const setsRepsLine = parts[2].substring(1).trim();
      console.log("Sets/reps line:", setsRepsLine);
      
      // Format 1: "5 setsX15 reps" (with X)
      // Format 2: "5 sets\n-15 reps" (separate lines)
      // Format 3: "5 sets 15 reps" (space separated)
      
      let sets = 0;
      let reps = 0;
      
      // Try format 1: "5 setsX15 reps"
      const format1Match = setsRepsLine.match(/(\d+)\s*sets\s*[xX]\s*(\d+)\s*reps/);
      if (format1Match) {
        sets = parseInt(format1Match[1]);
        reps = parseInt(format1Match[2]);
      } else {
        // Try format 2: Separate values
        const setsMatch = setsRepsLine.match(/(\d+)\s*sets/);
        if (setsMatch) sets = parseInt(setsMatch[1]);
        
        // Check if reps is in the same line or next line
        const repsMatch = setsRepsLine.match(/(\d+)\s*reps/);
        if (repsMatch) {
          reps = parseInt(repsMatch[1]);
        } else if (parts.length > 3) {
          // Look for reps in next part
          const repsLine = parts[3].substring(1).trim();
          const nextRepsMatch = repsLine.match(/(\d+)\s*reps/);
          if (nextRepsMatch) reps = parseInt(nextRepsMatch[1]);
        }
      }
      
      details.sets = sets || 0;
      details.reps = reps || 0;
      
      // Parse weight (handle different weight positions based on format)
      const weightIndex = parts.findIndex(part => part.includes('kg'));
      const weightLine = weightIndex !== -1 ? parts[weightIndex].substring(1).trim() : parts[3].substring(1).trim();
      const weightMatch = weightLine.match(/(\d+(?:\.\d+)?)\s*kg/);
      details.weight = weightMatch ? parseFloat(weightMatch[1]) : 0;
      
      // Parse duration (handle different duration positions)
      const durationIndex = parts.findIndex(part => part.includes('min'));
      const durationLine = durationIndex !== -1 ? parts[durationIndex].substring(1).trim() : parts[4].substring(1).trim();
      const durationMatch = durationLine.match(/(\d+(?:\.\d+)?)\s*min/);
      details.duration = durationMatch ? parseFloat(durationMatch[1]) : 0;
      
      console.log("Parsed details:", details);
      return details;
      
    } catch (error) {
      console.error("Error parsing workout line:", error);
      return null;
    }
  }
  return null;
};

// Enhanced function to calculate calories burnt for a workout
const calculateCaloriesBurnt = (workoutDetails, userWeight) => {
  const { workoutName, duration, sets, reps, weight, category } = workoutDetails;
  
  // Use user's weight for calculation (more accurate)
  const weightInKg = userWeight || 70;
  const durationInMinutes = parseFloat(duration);

  // Get MET value for the specific exercise
  let metValue = getMETValue(workoutName, category, sets, reps, weight);

  // Calculate calories using the standard formula: 
  // Calories = MET × weight in kg × time in hours
  const calories = metValue * weightInKg * (durationInMinutes / 60);

  return Math.round(calories * 100) / 100; // Round to 2 decimal places
};

// Function to get appropriate MET value
const getMETValue = (workoutName, category, sets, reps, weight) => {
  // Try to get specific MET value for the exercise
  if (MET_VALUES[workoutName]) {
    // Determine intensity based on sets, reps, and weight
    const intensity = determineIntensity(sets, reps, weight, category);
    
    // Return appropriate MET value based on intensity
    if (MET_VALUES[workoutName][intensity]) {
      return MET_VALUES[workoutName][intensity];
    }
    
    // If specific intensity not found, return moderate or first available
    return MET_VALUES[workoutName]["moderate"] || 
           MET_VALUES[workoutName]["vigorous"] || 
           MET_VALUES[workoutName]["light"] ||
           Object.values(MET_VALUES[workoutName])[0];
  }

  // If exercise not found, use category default
  return DEFAULT_CATEGORY_MET[category] || 5; // Default to 5 if category not found
};

// Function to determine workout intensity
const determineIntensity = (sets, reps, weight, category) => {
  if (category === "strength") {
    // For strength training, intensity is based on weight and reps
    if (weight > 0) {
      if (reps <= 6) return "vigorous"; // Heavy weight, low reps
      if (reps <= 12) return "moderate"; // Moderate weight, medium reps
      return "light"; // Light weight, high reps
    }
    return "moderate"; // Bodyweight exercises
  }

  // For cardio and other categories, use duration and general intensity
  if (category === "hiit") return "vigorous";
  if (category === "yoga") return "light";
  
  // Default to moderate intensity
  return "moderate";
};

export const getUserProfile = async (req, res) => {
  try {
    const userId = req.user.id; // Assuming `verifyToken` middleware attaches `user`
    const user = await User.findById(userId).select("-password"); // Exclude password

    if (!user) return res.status(404).json({ message: "User not found" });

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: "Error fetching user profile", error });
  }
};

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = "uploads/profile_pictures";
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    cb(null, req.user.id + path.extname(file.originalname)); // Save file with user ID as name
  },
});

const upload = multer({ storage });

// Update User Profile
export const updateUserProfile = async (req, res, next) => {
  try {
    let updateData = {
      name: req.body.name,
      age: req.body.age,
      weight: req.body.weight, // Make sure to include weight updates
    };

    // If an image is uploaded, update profile picture
    if (req.file) {
      updateData.img = `/uploads/profile_pictures/${req.file.filename}`;
    }

    const updatedUser = await User.findByIdAndUpdate(req.user.id, updateData, { new: true });

    res.status(200).json(updatedUser);
  } catch (error) {
    next(error);
  }
};

// Export multer middleware
export const uploadMiddleware = upload.single("img");