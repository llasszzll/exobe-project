"use client";

import { useEffect, useRef } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const SalesChart = () => {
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
    const salesData = [12000, 19000, 15000, 22000, 18000, 25000, 21000, 28000, 24000, 30000, 27000, 35000];

    const isDark = document.documentElement.classList.contains("dark");

    chartInstance.current = new ChartJS(ctx, {
      type: "line",
      data: {
        labels: months,
        datasets: [
          {
            label: "Sales (ZAR)",
            data: salesData,
            borderColor: "#DC143C",
            backgroundColor: (ctx) => {
              const gradient = ctx.chart.ctx.createLinearGradient(0, 0, 0, 400);
              gradient.addColorStop(0, "rgba(220, 20, 60, 0.3)");
              gradient.addColorStop(1, "rgba(220, 20, 60, 0)");
              return gradient;
            },
            fill: true,
            tension: 0.4,
            pointBackgroundColor: "#DC143C",
            pointBorderColor: "#DC143C",
            pointRadius: 4,
            pointHoverRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false,
          },
          tooltip: {
            backgroundColor: isDark ? "#1a1a1a" : "#ffffff",
            titleColor: isDark ? "#ffffff" : "#0a0a0a",
            bodyColor: isDark ? "#a0a0a0" : "#666666",
            borderColor: isDark ? "#333" : "#e5e5e5",
            borderWidth: 1,
            padding: 12,
            callbacks: {
              label: (context) => `R ${(context.parsed.y ?? 0).toLocaleString()}`,
            },
          },
        },
        scales: {
          x: {
            grid: {
              display: false,
            },
            ticks: {
              color: isDark ? "#666" : "#999",
            },
          },
          y: {
            grid: {
              color: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)",
            },
            ticks: {
              color: isDark ? "#666" : "#999",
              callback: (value) => `R${(value as number / 1000).toFixed(0)}k`,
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

export default SalesChart;
