import React, { useState, useEffect } from "react";
import {
  FaMemory,
  FaChartPie,
  FaChevronDown,
  FaServer,
  FaCheckCircle,
  FaExclamationTriangle,
} from "react-icons/fa";

/**
 * Safely initialize the Node.js OS module.
 * Provides a fallback for standard browser environments to prevent crashes.
 */
const os = window.require ? window.require("os") : null;

function Memory() {
  const [showScrollIcon, setShowScrollIcon] = useState(true);

  // Initialize state with default values to avoid rendering errors
  const [memoryData, setMemoryData] = useState({
    total: 0,
    free: 0,
    used: 0,
    percentage: 0,
  });

  useEffect(() => {
    if (!os) return;

    // The total memory of the system is static, so we fetch it once
    const totalMemBytes = os.totalmem();

    /**
     * Set up a 1-second interval to fetch dynamic memory metrics.
     * Calculates the used memory and the overall usage percentage.
     */
    const interval = setInterval(() => {
      try {
        const freeMemBytes = os.freemem();
        const usedMemBytes = totalMemBytes - freeMemBytes;

        // Calculate the percentage of memory currently in use
        const usagePercentage = ((usedMemBytes / totalMemBytes) * 100).toFixed(
          1,
        );

        setMemoryData({
          total: totalMemBytes,
          free: freeMemBytes,
          used: usedMemBytes,
          percentage: parseFloat(usagePercentage),
        });
      } catch (err) {
        console.error("Critical: Failed to track live memory metrics.", err);
      }
    }, 1000);

    // Initial call to populate data immediately without waiting 1 second
    try {
      const freeMemBytes = os.freemem();
      const usedMemBytes = totalMemBytes - freeMemBytes;
      setMemoryData({
        total: totalMemBytes,
        free: freeMemBytes,
        used: usedMemBytes,
        percentage: parseFloat(
          ((usedMemBytes / totalMemBytes) * 100).toFixed(1),
        ),
      });
    } catch (err) {}

    return () => clearInterval(interval);
  }, []);

  /**
   * Monitor scroll events to toggle the visibility of the scroll indicator icon.
   */
  const handleScroll = (e) => {
    if (e.target.scrollTop > 40) {
      setShowScrollIcon(false);
    } else {
      setShowScrollIcon(true);
    }
  };

  /**
   * Utility function to convert raw bytes into a human-readable Gigabyte (GB) format.
   */
  const formatGB = (bytes) => {
    if (!bytes) return "0.00";
    return (bytes / 1024 ** 3).toFixed(2);
  };

  /**
   * Determine the health status and color of the memory usage.
   * Changes to warning/danger colors if RAM usage is exceptionally high.
   */
  const getUsageStatus = (percentage) => {
    if (percentage < 60)
      return {
        color: "#22c55e",
        text: "Optimal",
        icon: <FaCheckCircle className="text-green-500" />,
      }; // Green
    if (percentage < 85)
      return {
        color: "#eab308",
        text: "Moderate Load",
        icon: <FaExclamationTriangle className="text-yellow-500" />,
      }; // Yellow
    return {
      color: "#eb2a2d",
      text: "Critical Load",
      icon: <FaExclamationTriangle className="text-red-500 animate-pulse" />,
    }; // Red
  };

  // Render an alert state if the application is not executed within the Electron ecosystem
  if (!os || memoryData.total === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full w-full text-center p-8">
        <div className="bg-white/80 backdrop-blur-xl p-10 rounded-4xl border border-red-100 shadow-[0_20px_50px_rgba(235,42,45,0.1)] max-w-md">
          <FaMemory className="text-[#eb2a2d] text-6xl mx-auto mb-4 animate-bounce" />
          <h2 className="text-2xl font-extrabold text-gray-800 mb-2">
            Hardware Access Denied
          </h2>
          <p className="text-gray-500 font-medium text-sm leading-relaxed">
            Memory metrics require the Node.js runtime. Please launch this
            interface via the Electron application.
          </p>
        </div>
      </div>
    );
  }

  const status = getUsageStatus(memoryData.percentage);
  const totalGB = formatGB(memoryData.total);
  const usedGB = formatGB(memoryData.used);
  const freeGB = formatGB(memoryData.free);

  return (
    // Main Scrollable Container: Hides scrollbar completely
    <div
      onScroll={handleScroll}
      className="relative h-full w-full overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none'] pb-12"
    >
      {/* Decorative Background Glows for Glassmorphism */}
      <div className="absolute top-10 right-10 w-87.5 h-87.5 bg-linear-to-br from-green-200/30 to-transparent rounded-full blur-[100px] pointer-events-none -z-10"></div>
      <div className="absolute bottom-20 left-10 w-100 h-100 bg-linear-to-tr from-purple-200/30 to-transparent rounded-full blur-[120px] pointer-events-none -z-10"></div>

      {/* Header Section */}
      <div className="mb-10 pl-4 border-l-4 border-[#eb2a2d] relative z-10">
        <h1 className="text-4xl sm:text-5xl font-extrabold bg-clip-text text-transparent bg-linear-to-r from-gray-900 to-gray-600 tracking-tight pb-1">
          Memory Allocation
        </h1>
        <p className="text-gray-500 mt-1 font-semibold text-sm sm:text-base">
          Real-time physical Random Access Memory (RAM) utilization analysis.
        </p>
      </div>

      {/* Responsive Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">
        {/* Memory Hero Identity Widget - Spans full width */}
        <div className="lg:col-span-12 bg-white/70 backdrop-blur-2xl p-6 sm:p-8 rounded-4xl border border-white shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_40px_rgba(235,42,45,0.06)] transition-shadow duration-500 flex flex-col md:flex-row items-center md:items-start gap-6 sm:gap-8 group">
          <div className="p-6 bg-linear-to-br from-gray-900 to-gray-800 rounded-[28px] shadow-xl border border-gray-700 shrink-0 group-hover:scale-105 transition-transform duration-500 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full blur-2xl"></div>
            <FaMemory className="text-green-400 text-6xl drop-shadow-md relative z-10" />
          </div>

          <div className="text-center md:text-left flex-1 w-full">
            <div className="inline-block bg-red-50 text-[#eb2a2d] px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-red-100 mb-3">
              Physical Memory Space
            </div>
            <h2 className="text-4xl sm:text-5xl font-black text-gray-900 tracking-tight wrap-break-word mb-4">
              {totalGB}{" "}
              <span className="text-2xl text-gray-500 font-bold">
                GB Total RAM
              </span>
            </h2>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
              <span className="flex items-center gap-2 bg-white/80 backdrop-blur-md px-5 py-2.5 rounded-xl text-sm font-bold text-gray-700 shadow-sm border border-gray-100">
                <FaServer className="text-purple-500" size={16} />
                System Hardware
              </span>
              <span
                className="flex items-center gap-2 bg-white/80 backdrop-blur-md px-5 py-2.5 rounded-xl text-sm font-bold shadow-sm border border-gray-100"
                style={{ color: status.color }}
              >
                {status.icon}
                Status: {status.text}
              </span>
            </div>
          </div>
        </div>

        {/* Live Circular Usage Chart Widget */}
        <div className="lg:col-span-5 bg-linear-to-br from-white to-gray-50/80 backdrop-blur-xl p-8 rounded-4xl border border-white shadow-[0_12px_30px_rgba(0,0,0,0.05)] flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="flex items-center gap-3 mb-2 w-full justify-center">
            <FaChartPie className="text-gray-400" size={20} />
            <h3 className="font-extrabold text-gray-800 text-xl">
              Consumption Chart
            </h3>
          </div>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-8">
            Live Memory Footprint
          </p>

          {/* Custom Circular Donut Chart using Conic Gradient */}
          <div className="relative w-48 h-48 sm:w-56 sm:h-56 flex items-center justify-center rounded-full bg-white shadow-inner border-[6px] border-gray-50 transition-all duration-300">
            <div
              className="absolute inset-0 rounded-full transition-all duration-1000 ease-in-out"
              style={{
                background: `conic-gradient(${status.color} ${memoryData.percentage}%, #f3f4f6 ${memoryData.percentage}%)`,
                boxShadow: `0 0 30px ${status.color}40`,
              }}
            ></div>
            {/* Inner White Circle to create Donut hole */}
            <div className="absolute inset-3 sm:inset-4 rounded-full bg-white shadow-lg flex flex-col items-center justify-center z-10">
              <span className="text-4xl sm:text-5xl font-black text-gray-800 tracking-tighter">
                {memoryData.percentage}
                <span className="text-xl sm:text-2xl text-gray-500">%</span>
              </span>
              <span className="text-[10px] font-bold text-gray-400 uppercase mt-1 tracking-widest">
                In Use
              </span>
            </div>
          </div>
        </div>

        {/* Detailed Breakdown Grid Widget */}
        <div className="lg:col-span-7 bg-white/70 backdrop-blur-xl p-6 sm:p-8 rounded-4xl border border-white shadow-[0_8px_30px_rgba(0,0,0,0.04)] flex flex-col justify-center">
          <h3 className="font-extrabold text-gray-800 text-xl mb-6 flex items-center gap-3">
            <div className="p-2 bg-gray-100 rounded-lg">
              <FaMemory className="text-gray-600" />
            </div>
            Capacity Breakdown
          </h3>

          <div className="space-y-4">
            {/* Used Memory Bar */}
            <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">
                  Allocated (Used)
                </p>
                <p className="text-2xl font-black text-gray-800">
                  {usedGB}{" "}
                  <span className="text-sm font-bold text-gray-500">GB</span>
                </p>
              </div>
              <div className="w-full sm:w-1/2 bg-gray-100 rounded-full h-3 overflow-hidden shadow-inner">
                <div
                  className="h-full rounded-full transition-all duration-1000 ease-in-out"
                  style={{
                    width: `${memoryData.percentage}%`,
                    backgroundColor: status.color,
                  }}
                ></div>
              </div>
            </div>

            {/* Free Memory Bar */}
            <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">
                  Available (Free)
                </p>
                <p className="text-2xl font-black text-gray-800">
                  {freeGB}{" "}
                  <span className="text-sm font-bold text-gray-500">GB</span>
                </p>
              </div>
              <div className="w-full sm:w-1/2 bg-gray-100 rounded-full h-3 overflow-hidden shadow-inner">
                <div
                  className="h-full rounded-full bg-gray-400 transition-all duration-1000 ease-in-out"
                  style={{ width: `${100 - memoryData.percentage}%` }}
                ></div>
              </div>
            </div>

            {/* Informational Text */}
            <div className="px-2 pt-2">
              <p className="text-xs text-gray-500 font-medium">
                * Memory utilization is dynamically calculated based on absolute
                hardware capacity. High utilization may affect system
                responsiveness.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Scroll Down Indicator */}
      <div
        className={`fixed bottom-6 left-1/2 transform -translate-x-1/2 transition-all duration-500 z-50 ${
          showScrollIcon
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-10 pointer-events-none"
        }`}
      >
        <div className="bg-white/90 backdrop-blur-md p-3.5 rounded-full shadow-[0_8px_24px_rgba(235,42,45,0.25)] animate-bounce border border-red-100 cursor-pointer">
          <FaChevronDown className="text-[#eb2a2d] text-lg" />
        </div>
      </div>
    </div>
  );
}

export default Memory;
