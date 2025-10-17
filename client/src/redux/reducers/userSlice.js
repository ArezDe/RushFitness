import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  currentUser: null,
  workouts: [], // Add workouts state
};

export const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    loginSuccess: (state, action) => {
      state.currentUser = action.payload.user;
      localStorage.setItem("fittrack-app-token", action.payload.token);
    },
    logout: (state) => {
      state.currentUser = null;
      state.workouts = []; // Reset workouts on logout
      localStorage.removeItem("fittrack-app-token");
    },
    setWorkouts: (state, action) => {
      state.workouts = action.payload; // Store workouts in Redux
    },
  },
});

export const { loginSuccess, logout, setWorkouts } = userSlice.actions;

export default userSlice.reducer;
