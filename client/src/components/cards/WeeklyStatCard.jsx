import React from "react";
import styled from "styled-components";
import { BarChart } from "@mui/x-charts/BarChart";

const Card = styled.div`
  flex: 1;
  min-width: 280px;
  padding: 24px;
  border: 1px solid ${({ theme }) => theme.text_primary + 20};
  border-radius: 14px;
  box-shadow: 1px 6px 20px 0px ${({ theme }) => theme.primary + 15};
  display: flex;
  flex-direction: column;
  gap: 6px;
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

const LoadingText = styled.div`
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  color: ${({ theme }) => theme.text_secondary};
  font-style: italic;
`;

const WeeklyStatCard = ({ data }) => {
  // Check if we have valid weekly data
  const hasValidData = data?.totalWeeksCaloriesBurnt && 
                      data.totalWeeksCaloriesBurnt.weeks && 
                      data.totalWeeksCaloriesBurnt.weeks.length > 0;

  return (
    <Card>
      <Title>Weekly Calories Burned</Title>
      {hasValidData ? (
        <BarChart
          xAxis={[
            { 
              scaleType: "band", 
              data: data.totalWeeksCaloriesBurnt.weeks 
            },
          ]}
          series={[{ 
            data: data.totalWeeksCaloriesBurnt.caloriesBurned 
          }]}
          height={300}
        />
      ) : (
        <LoadingText>
          {data ? "No weekly data available" : "Loading..."}
        </LoadingText>
      )}
    </Card>
  );
};

export default WeeklyStatCard;