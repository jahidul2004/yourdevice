import React, { useState, useEffect, useRef } from "react";
import {
  FaMicrochip,
  FaTachometerAlt,
  FaServer,
  FaChevronDown,
  FaBolt,
  FaThermometerHalf,
} from "react-icons/fa";

/**
 * Safely initialize the Node.js OS module.
 * Provides a fallback for standard browser environments to prevent crashes.
 */
const os = window.require ? window.require("os") : null;

function Processor() {
  const [showScrollIcon, setShowScrollIcon] = useState(true);
  const [cpuData, setCpuData] = useState(os ? os.cpus() : []);
  const [cpuUsage, setCpuUsage] = useState([]);

  // Reference to store previous CPU tick data for calculating live usage percentage
  const prevCpuData = useRef(os ? os.cpus() : []);

  useEffect(() => {
    if (!os) return;

    /**
     * Set up a 1-second interval to fetch dynamic CPU metrics.
     * Calculates the load percentage by comparing the current and previous CPU ticks.
     */
    const interval = setInterval(() => {
      try {
        const currentCpus = os.cpus();
        setCpuData(currentCpus);

        // Calculate usage percentage for each core
        const usagePercentages = currentCpus.map((core, index) => {
          const prevCore = prevCpuData.current[index];
          if (!prevCore) return 0;

          const prevTimes = prevCore.times;
          const currTimes = core.times;

          // Calculate total time differences
          const prevTotal = Object.values(prevTimes).reduce(
            (acc, tv) => acc + tv,
            0,
          );
          const currTotal = Object.values(currTimes).reduce(
            (acc, tv) => acc + tv,
            0,
          );

          const totalDiff = currTotal - prevTotal;
          const idleDiff = currTimes.idle - prevTimes.idle;

          // Calculate percentage (guard against division by zero)
          const percentage =
            totalDiff === 0
              ? 0
              : Math.round(100 - (100 * idleDiff) / totalDiff);
          return percentage;
        });

        setCpuUsage(usagePercentages);

        // Update the reference for the next tick
        prevCpuData.current = currentCpus;
      } catch (err) {
        console.error("Critical: Failed to track live CPU metrics.", err);
      }
    }, 1000);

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
   * Helper function to determine progress bar color based on usage threshold.
   */
  const getUsageColor = (percentage) => {
    if (percentage < 50) return "bg-green-500 shadow-green-500/50";
    if (percentage < 80) return "bg-yellow-500 shadow-yellow-500/50";
    return "bg-[#eb2a2d] shadow-red-500/50";
  };

  // Render an alert state if the application is not executed within the Electron ecosystem
  if (!os || cpuData.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full w-full text-center p-8">
        <div className="bg-white/80 backdrop-blur-xl p-10 rounded-4xl border border-red-100 shadow-[0_20px_50px_rgba(235,42,45,0.1)] max-w-md">
          <FaMicrochip className="text-[#eb2a2d] text-6xl mx-auto mb-4 animate-bounce" />
          <h2 className="text-2xl font-extrabold text-gray-800 mb-2">
            Hardware Access Denied
          </h2>
          <p className="text-gray-500 font-medium text-sm leading-relaxed">
            CPU metrics require the Node.js runtime. Please launch this
            interface via the Electron application.
          </p>
        </div>
      </div>
    );
  }

  const primaryProcessorModel = cpuData[0]?.model || "Unknown Processor";
  const logicalCoresCount = cpuData.length;
  // Calculate average usage across all cores
  const averageUsage =
    cpuUsage.length > 0
      ? Math.round(cpuUsage.reduce((a, b) => a + b, 0) / cpuUsage.length)
      : 0;

  return (
    // Main Scrollable Container: Hides scrollbar completely
    <div
      onScroll={handleScroll}
      className="relative h-full w-full overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none'] pb-12"
    >
      {/* Decorative Background Glows for Glassmorphism */}
      <div className="absolute top-10 right-20 w-100 h-100 bg-linear-to-br from-red-300/30 to-transparent rounded-full blur-[120px] pointer-events-none -z-10"></div>
      <div className="absolute bottom-20 left-0 w-100 h-100 bg-linear-to-tr from-orange-200/30 to-transparent rounded-full blur-[100px] pointer-events-none -z-10"></div>

      {/* Header Section */}
      <div className="mb-10 pl-4 border-l-4 border-[#eb2a2d] relative z-10">
        <h1 className="text-4xl sm:text-5xl font-extrabold bg-clip-text text-transparent bg-linear-to-r from-gray-900 to-gray-600 tracking-tight pb-1">
          Processor Metrics
        </h1>
        <p className="text-gray-500 mt-1 font-semibold text-sm sm:text-base">
          Live computational diagnostics and per-core utilization analysis.
        </p>
      </div>

      {/* Responsive Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">
        {/* CPU Hero Identity Widget - Spans full width */}
        <div className="lg:col-span-12 bg-white/70 backdrop-blur-2xl p-6 sm:p-8 rounded-4xl border border-white shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_40px_rgba(235,42,45,0.06)] transition-shadow duration-500 flex flex-col md:flex-row items-center md:items-start gap-6 sm:gap-8 group">
          <div className="p-6 bg-linear-to-br from-gray-900 to-gray-800 rounded-[28px] shadow-xl border border-gray-700 shrink-0 group-hover:scale-105 transition-transform duration-500 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full blur-2xl"></div>
            <FaMicrochip className="text-blue-400 text-6xl drop-shadow-md relative z-10" />
          </div>

          <div className="text-center md:text-left flex-1 w-full">
            <div className="inline-block bg-red-50 text-[#eb2a2d] px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-red-100 mb-3">
              Central Processing Unit
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-gray-900 tracking-tight wrap-break-word mb-4">
              {primaryProcessorModel}
            </h2>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
              <span className="flex items-center gap-2 bg-white/80 backdrop-blur-md px-5 py-2.5 rounded-xl text-sm font-bold text-gray-700 shadow-sm border border-gray-100">
                <FaServer className="text-blue-500" size={16} />
                {logicalCoresCount} Logical Cores
              </span>
              <span className="flex items-center gap-2 bg-white/80 backdrop-blur-md px-5 py-2.5 rounded-xl text-sm font-bold text-gray-700 shadow-sm border border-gray-100">
                <FaThermometerHalf className="text-orange-500" size={16} />
                Live Monitoring Active
              </span>
            </div>
          </div>
        </div>

        {/* Aggregate CPU Load Chart/Dial Widget */}
        <div className="lg:col-span-4 bg-linear-to-br from-white to-gray-50/80 backdrop-blur-xl p-8 rounded-4xl border border-white shadow-[0_12px_30px_rgba(0,0,0,0.05)] flex flex-col items-center justify-center text-center relative overflow-hidden">
          <h3 className="font-extrabold text-gray-800 text-xl mb-1">
            Global CPU Load
          </h3>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-6">
            Average Compute Utilization
          </p>

          {/* Custom Circular-like Progress Display */}
          <div className="relative w-40 h-40 flex items-center justify-center rounded-full bg-white shadow-inner border-4 border-gray-50">
            <div
              className="absolute inset-0 rounded-full opacity-20 transition-all duration-700"
              style={{
                background: `conic-gradient(#eb2a2d ${averageUsage}%, #f3f4f6 ${averageUsage}%)`,
              }}
            ></div>
            <div className="relative z-10 flex flex-col items-center">
              <span className="text-5xl font-black text-gray-800">
                {averageUsage}
                <span className="text-2xl">%</span>
              </span>
              <span className="text-xs font-bold text-gray-400 uppercase mt-1">
                Load
              </span>
            </div>
          </div>
        </div>

        {/* Live Core Usage Bar Chart Widget */}
        <div className="lg:col-span-8 bg-white/70 backdrop-blur-xl p-6 sm:p-8 rounded-4xl border border-white shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-red-50 text-[#eb2a2d] rounded-2xl border border-red-100">
              <FaTachometerAlt size={20} />
            </div>
            <div>
              <h3 className="font-extrabold text-gray-800 text-lg">
                Per-Core Activity Chart
              </h3>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                Live Execution Load (%)
              </p>
            </div>
          </div>

          {/* Bar Chart Implementation utilizing Tailwind CSS */}
          <div className="space-y-4">
            {cpuUsage.map((usage, index) => (
              <div key={index} className="flex items-center gap-4">
                <span className="text-xs font-bold text-gray-500 w-16 text-right">
                  Core {index}
                </span>
                <div className="flex-1 bg-gray-100 rounded-full h-3 sm:h-4 overflow-hidden relative shadow-inner">
                  <div
                    className={`h-full rounded-full transition-all duration-500 shadow-lg ${getUsageColor(usage)}`}
                    style={{ width: `${usage}%` }}
                  ></div>
                </div>
                <span className="text-xs font-black text-gray-700 w-10 text-left">
                  {usage}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Detailed Core Clock Speeds Widget */}
        <div className="lg:col-span-12 bg-white/70 backdrop-blur-xl p-6 sm:p-8 rounded-4xl border border-white shadow-[0_8px_30px_rgba(0,0,0,0.04)] mt-2">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-50 text-blue-500 rounded-2xl border border-blue-100">
                <FaBolt size={20} />
              </div>
              <div>
                <h3 className="font-extrabold text-gray-800 text-lg">
                  Live Core Frequencies
                </h3>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  Real-time Clock Speeds (MHz)
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
            {cpuData.map((core, index) => (
              <div
                key={index}
                className="bg-linear-to-b from-white to-gray-50 p-4 rounded-[20px] border border-gray-100 shadow-[0_4px_12px_rgba(0,0,0,0.02)] flex flex-col items-center justify-center text-center hover:border-blue-200 transition-colors"
              >
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">
                  Core {index}
                </span>
                <span className="text-xl sm:text-2xl font-black text-gray-800 tracking-tight">
                  {core.speed}{" "}
                  <span className="text-xs font-bold text-gray-500">MHz</span>
                </span>
              </div>
            ))}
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

export default Processor;
