import React, { useState } from "react";
import styled from "styled-components";
import TextInput from "./TextInput";
import Button from "./Button";

const Card = styled.div`
  flex: 1;
  min-width: 280px;
  padding: 24px;
  border: 1px solid ${({ theme }) => theme.text_primary + 20};
  border-radius: 14px;
  box-shadow: 1px 6px 20px 0px ${({ theme }) => theme.primary + 15};
  display: flex;
  flex-direction: column;
  gap: 16px;
  @media (max-width: 600px) {
    padding: 16px;
  }
`;

const Title = styled.div`
  font-weight: 600;
  font-size: 16px;
  color: ${({ theme }) => theme.primary};
  @media (max-width: 600px) {
    font-size: 14px;
  }
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Label = styled.label`
  font-size: 14px;
  font-weight: 500;
  color: ${({ theme }) => theme.text_primary};
`;

const Select = styled.select`
  padding: 12px;
  border: 1px solid ${({ theme }) => theme.text_primary + 40};
  border-radius: 8px;
  background: ${({ theme }) => theme.bg};
  color: ${({ theme }) => theme.text_primary};
  font-size: 14px;
  cursor: pointer;
  
  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.primary};
  }
`;

const Option = styled.option`
  background: ${({ theme }) => theme.bg};
  color: ${({ theme }) => theme.text_primary};
`;

const InputGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  
  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`;

const WorkoutPreview = styled.div`
  background: ${({ theme }) => theme.primary + 10};
  border: 1px solid ${({ theme }) => theme.primary + 30};
  border-radius: 8px;
  padding: 16px;
  margin-top: 8px;
`;

const PreviewTitle = styled.div`
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 8px;
  color: ${({ theme }) => theme.primary};
`;

const PreviewText = styled.pre`
  margin: 0;
  font-family: inherit;
  white-space: pre-wrap;
  font-size: 12px;
  color: ${({ theme }) => theme.text_secondary};
  line-height: 1.4;
`;

const AddWorkout = ({ addNewWorkout, buttonLoading, userWeight }) => {
  const [workoutData, setWorkoutData] = useState({
    category: "",
    workoutName: "",
    sets: "3",
    reps: "10",
    weight: "",
    duration: "",
    customWorkoutName: ""
  });

  // Predefined workout options
  const workoutCategories = {
    cardio: [
      "Running", "Cycling", "Swimming", "Jump Rope", "Rowing", 
      "Elliptical", "Stair Climber", "Walking", "Hiking"
    ],
    strength: [
      "Bench Press", "Squats", "Deadlifts", "Shoulder Press", 
      "Bicep Curls", "Tricep Extensions", "Pull-ups", "Push-ups",
      "Lunges", "Leg Press"
    ],
    hiit: [
      "Burpees", "Mountain Climbers", "Jump Squats", "High Knees",
      "Box Jumps", "Battle Ropes", "Kettlebell Swings"
    ],
    yoga: [
      "Vinyasa Flow", "Hatha Yoga", "Power Yoga", "Yin Yoga",
      "Ashtanga", "Hot Yoga"
    ],
    sports: [
      "Basketball", "Soccer", "Tennis", "Volleyball",
      "Badminton", "Boxing", "Martial Arts"
    ]
  };

  const handleInputChange = (field, value) => {
    setWorkoutData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleWorkoutNameSelect = (name) => {
    setWorkoutData(prev => ({
      ...prev,
      workoutName: name,
      customWorkoutName: "" // Clear custom name when selecting from list
    }));
  };

  const handleCustomWorkoutName = (name) => {
    setWorkoutData(prev => ({
      ...prev,
      workoutName: name,
      customWorkoutName: name
    }));
  };

  const generateWorkoutString = () => {
    if (!workoutData.category || !workoutData.workoutName || !workoutData.duration) {
      return "";
    }

    return `#${workoutData.category}
-${workoutData.workoutName}
-${workoutData.sets} sets
-${workoutData.reps} reps
-${workoutData.weight || "0"} kg
-${workoutData.duration} min`;
  };

  const handleAddWorkout = () => {
    const workoutString = generateWorkoutString();
    if (workoutString) {
      addNewWorkout(workoutString);
      // Reset form after successful addition
      setWorkoutData({
        category: "",
        workoutName: "",
        sets: "3",
        reps: "10",
        weight: "",
        duration: "",
        customWorkoutName: ""
      });
    }
  };

  const isFormValid = workoutData.category && workoutData.workoutName && workoutData.duration;

  return (
    <Card>
      <Title>Add New Workout</Title>

      {/* Category Selection */}
      <FormGroup>
        <Label>Workout Category *</Label>
        <Select
          value={workoutData.category}
          onChange={(e) => {
            handleInputChange("category", e.target.value);
            handleInputChange("workoutName", ""); // Reset workout name when category changes
          }}
        >
          <Option value="">Select a category</Option>
          <Option value="cardio">🏃‍♂️ Cardio</Option>
          <Option value="strength">💪 Strength Training</Option>
          <Option value="hiit">🔥 HIIT</Option>
          <Option value="yoga">🧘‍♀️ Yoga & Flexibility</Option>
          <Option value="sports">⚽ Sports</Option>
        </Select>
      </FormGroup>

      {/* Workout Name Selection */}
      {workoutData.category && (
        <FormGroup>
          <Label>Workout Name *</Label>
          <Select
            value={workoutData.workoutName}
            onChange={(e) => handleWorkoutNameSelect(e.target.value)}
          >
            <Option value="">Select a workout</Option>
            {workoutCategories[workoutData.category]?.map((workout) => (
              <Option key={workout} value={workout}>
                {workout}
              </Option>
            ))}
            <Option value="custom">Other (custom)</Option>
          </Select>
        </FormGroup>
      )}

      {/* Custom Workout Name Input */}
      {workoutData.workoutName === "custom" && (
        <FormGroup>
          <Label>Custom Workout Name *</Label>
          <TextInput
            placeholder="Enter your custom workout name"
            value={workoutData.customWorkoutName}
            handelChange={(e) => handleCustomWorkoutName(e.target.value)}
          />
        </FormGroup>
      )}

      {/* Sets, Reps, Weight, Duration */}
      <InputGrid>
        <FormGroup>
          <Label>Sets</Label>
          <Select
            value={workoutData.sets}
            onChange={(e) => handleInputChange("sets", e.target.value)}
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
              <Option key={num} value={num.toString()}>
                {num} {num === 1 ? 'set' : 'sets'}
              </Option>
            ))}
          </Select>
        </FormGroup>

        <FormGroup>
          <Label>Reps</Label>
          <Select
            value={workoutData.reps}
            onChange={(e) => handleInputChange("reps", e.target.value)}
          >
            {[5, 8, 10, 12, 15, 20, 25, 30].map(num => (
              <Option key={num} value={num.toString()}>
                {num} reps
              </Option>
            ))}
          </Select>
        </FormGroup>
      </InputGrid>

      <InputGrid>
        <FormGroup>
          <Label>Weight (kg)</Label>
          <TextInput
            type="number"
            placeholder="e.g., 70"
            value={workoutData.weight}
            handelChange={(e) => handleInputChange("weight", e.target.value)}
          />
        </FormGroup>

        <FormGroup>
          <Label>Duration (minutes) *</Label>
          <TextInput
            type="number"
            placeholder="e.g., 30"
            value={workoutData.duration}
            handelChange={(e) => handleInputChange("duration", e.target.value)}
            required
          />
        </FormGroup>
      </InputGrid>

      {/* Workout Preview */}
      {isFormValid && (
        <WorkoutPreview>
          <PreviewTitle>Workout Preview</PreviewTitle>
          <PreviewText>{generateWorkoutString()}</PreviewText>
        </WorkoutPreview>
      )}

      {/* User Weight Info */}
      {userWeight && (
        <div style={{ fontSize: '12px', color: '#666', textAlign: 'center' }}>
          Using your weight: {userWeight}kg for calorie calculations
        </div>
      )}

      <Button
        text="Add Workout"
        small
        onClick={handleAddWorkout}
        isLoading={buttonLoading}
        isDisabled={buttonLoading || !isFormValid}
      />
    </Card>
  );
};

export default AddWorkout;