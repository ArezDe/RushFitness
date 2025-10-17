import React from "react";
import styled from "styled-components";
import { PieChart } from "@mui/x-charts/PieChart";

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

const CategoryChart = ({ data }) => {
  // Check if we have valid pie chart data
  const hasValidData = data?.pieChartData && data.pieChartData.length > 0;

  return (
    <Card>
      <Title>Calories by Category</Title>
      {hasValidData ? (
        <PieChart
          series={[
            {
              data: data.pieChartData,
              innerRadius: 30,
              outerRadius: 120,
              paddingAngle: 5,
              cornerRadius: 5,
            },
          ]}
          height={300}
        />
      ) : (
        <LoadingText>
          {data ? "No category data available" : "Loading..."}
        </LoadingText>
      )}
    </Card>
  );
};

export default CategoryChart;