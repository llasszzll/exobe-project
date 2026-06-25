"use client";

import { useEffect, useRef } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const AdminChart = () => {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<ChartJS | null>(null);

  useEffect(() => {
    if (!chartRef.current) return;

    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    const ctx = chartRef.current.getContext("2d");
    if (!ctx) return;

    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const revenue = [45000, 52000, 48000, 61000, 58000, 72000, 68000, 85000, 78000, 92000, 88000, 105000];
    const orders = [28, 32, 25, 38, 35, 42, 40, 48, 44, 52, 50, 58];

    const isDark = document.documentElement.classList.contains("dark");

    chartInstance.current = new ChartJS(ctx, {
      type: "bar",
      data: {
        labels: months,
        datasets: [
          {
            label: "Revenue (ZAR)",
            data: revenue,
            backgroundColor: "rgba(220, 20, 60, 0.7)",
            borderColor: "#DC143C",
            borderWidth: 1,
            borderRadius: 4,
            yAxisID: "y",
          },
          {
            label: "Orders",
            data: orders,
            borderColor: "#3b82f6",
            backgroundColor: "rgba(59, 130, 246, 0.1)",
            borderWidth: 2,
            pointBackgroundColor: "#3b82f6",
            pointBorderColor: "#3b82f6",
            pointRadius: 3,
            type: "line",
            fill: true,
            tension: 0.4,
            yAxisID: "y1",
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: "index",
          intersect: false,
        },
        plugins: {
          legend: {
            position: "top",
            labels: {
              color: isDark ? "#a0a0a0" : "#666",
              usePointStyle: true,
            },
          },
          tooltip: {
            backgroundColor: isDark ? "#1a1a1a" : "#ffffff",
            titleColor: isDark ? "#ffffff" : "#0a0a0a",
            bodyColor: isDark ? "#a0a0a0" : "#666",
            borderColor: isDark ? "#333" : "#e5e5e5",
            borderWidth: 1,
            padding: 12,
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: isDark ? "#666" : "#999" },
          },
          y: {
            type: "linear",
            position: "left",
            grid: { color: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)" },
            ticks: {
              color: isDark ? "#666" : "#999",
              callback: (value) => `R${(value as number / 1000).toFixed(0)}k`,
            },
          },
          y1: {
            type: "linear",
            position: "right",
            grid: { display: false },
            ticks: {
              color: isDark ? "#666" : "#999",
              stepSize: 10,
            },
          },
        },
      },
    });

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, []);

  return (
    <div className="h-[300px]">
      <canvas ref={chartRef} />
    </div>
  );
};

export default AdminChart;
