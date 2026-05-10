import React, { useState, useEffect } from "react";
import {
  FaBatteryFull,
  FaDesktop,
  FaPlug,
  FaChevronDown,
  FaExpandArrowsAlt,
  FaPalette,
  FaBolt,
  FaExclamationTriangle,
} from "react-icons/fa";

function DisplayAndBattery() {
  const [showScrollIcon, setShowScrollIcon] = useState(true);

  // State for Display Metrics
  const [displayData, setDisplayData] = useState({
    width: 0,
    height: 0,
    availWidth: 0,
    availHeight: 0,
    colorDepth: 0,
    pixelRatio: 1,
  });

  // State for Battery Metrics
  const [batteryData, setBatteryData] = useState({
    supported: true,
    level: 0,
    charging: false,
    chargingTime: 0,
    dischargingTime: 0,
  });

  useEffect(() => {
    /**
     * Step 1: Initialize Display Metrics
     * Fetches screen resolution and color depth via the Window Screen API.
     */
    const updateDisplayMetrics = () => {
      if (window.screen) {
        setDisplayData({
          width: window.screen.width,
          height: window.screen.height,
          availWidth: window.screen.availWidth,
          availHeight: window.screen.availHeight,
          colorDepth: window.screen.colorDepth,
          pixelRatio: window.devicePixelRatio || 1,
        });
      }
    };

    updateDisplayMetrics();
    // Update on resize if the user moves the window to a different monitor
    window.addEventListener("resize", updateDisplayMetrics);

    /**
     * Step 2: Initialize Battery Telemetry
     * Uses the Navigator Battery API to stream live power data.
     */
    if ("getBattery" in navigator) {
      navigator
        .getBattery()
        .then((battery) => {
          const updateBattery = () => {
            setBatteryData({
              supported: true,
              level: Math.round(battery.level * 100),
              charging: battery.charging,
              chargingTime: battery.chargingTime,
              dischargingTime: battery.dischargingTime,
            });
          };

          // Initial fetch
          updateBattery();

          // Attach live event listeners for real-time updates
          battery.addEventListener("levelchange", updateBattery);
          battery.addEventListener("chargingchange", updateBattery);
          battery.addEventListener("chargingtimechange", updateBattery);
          battery.addEventListener("dischargingtimechange", updateBattery);
        })
        .catch((err) => {
          console.error("Warning: Battery API request failed.", err);
          setBatteryData((prev) => ({ ...prev, supported: false }));
        });
    } else {
      // Desktop PCs without batteries or unsupported browsers
      setBatteryData((prev) => ({ ...prev, supported: false }));
    }

    return () => {
      window.removeEventListener("resize", updateDisplayMetrics);
    };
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
   * Format raw seconds into a human-readable Time Remaining string.
   */
  const formatTime = (seconds) => {
    if (!seconds || seconds === Infinity) return "Calculating...";
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (hrs > 0) return `${hrs}h ${mins}m remaining`;
    return `${mins}m remaining`;
  };

  /**
   * Determine the visual theme of the battery based on current capacity.
   */
  const getBatteryTheme = (level, charging) => {
    if (charging)
      return {
        color: "#22c55e",
        bg: "bg-green-500",
        shadow: "shadow-green-500/40",
        text: "text-green-600",
      };
    if (level > 20)
      return {
        color: "#3b82f6",
        bg: "bg-blue-500",
        shadow: "shadow-blue-500/40",
        text: "text-blue-600",
      };
    return {
      color: "#eb2a2d",
      bg: "bg-[#eb2a2d] animate-pulse",
      shadow: "shadow-red-500/40",
      text: "text-[#eb2a2d]",
    };
  };

  const batTheme = getBatteryTheme(batteryData.level, batteryData.charging);

  return (
    // Main Scrollable Container: Hides scrollbar completely
    <div
      onScroll={handleScroll}
      className="relative h-full w-full overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none'] pb-12"
    >
      {/* Decorative Background Glows for Glassmorphism */}
      <div className="absolute top-0 right-0 w-125 h-125 bg-linear-to-bl from-yellow-200/40 to-transparent rounded-full blur-[100px] pointer-events-none -z-10"></div>
      <div className="absolute bottom-20 left-0 w-112.5 h-112.5 bg-linear-to-tr from-[#eb2a2d]/10 to-transparent rounded-full blur-[120px] pointer-events-none -z-10"></div>

      {/* Header Section */}
      <div className="mb-10 pl-4 border-l-4 border-[#eb2a2d] relative z-10">
        <h1 className="text-4xl sm:text-5xl font-extrabold bg-clip-text text-transparent bg-linear-to-r from-gray-900 to-gray-600 tracking-tight pb-1">
          Display & Power
        </h1>
        <p className="text-gray-500 mt-1 font-semibold text-sm sm:text-base">
          Visual metrics, screen architecture, and live battery telemetry.
        </p>
      </div>

      {/* Responsive Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">
        {/* Battery Telemetry Widget - Spans 7 cols on large screens */}
        <div className="lg:col-span-7 bg-white/70 backdrop-blur-2xl p-6 sm:p-8 rounded-4xl border border-white shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_40px_rgba(235,42,45,0.06)] transition-shadow duration-500 relative overflow-hidden group">
          <div className="flex items-center justify-between mb-8">
            <div className="inline-block bg-red-50 text-[#eb2a2d] px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-red-100 items-center gap-2">
              <FaBolt className={batteryData.charging ? "animate-pulse" : ""} />{" "}
              Power Source
            </div>
            {batteryData.supported && (
              <span
                className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-lg bg-gray-50 border border-gray-100 ${batTheme.text}`}
              >
                {batteryData.charging ? "Plugged In" : "On Battery"}
              </span>
            )}
          </div>

          {!batteryData.supported ? (
            // Fallback UI for Desktop PCs without battery or unsupported browsers
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="p-5 bg-gray-100 rounded-full mb-4 border border-gray-200">
                <FaPlug className="text-gray-400 text-4xl" />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-1">
                Direct AC Power
              </h3>
              <p className="text-sm font-medium text-gray-500 max-w-xs">
                No active battery detected. The system is running directly on AC
                desktop power or the API is restricted.
              </p>
            </div>
          ) : (
            // Live Battery Visualizer UI
            <div className="flex flex-col sm:flex-row items-center justify-center gap-8 sm:gap-12 py-4">
              {/* Dynamic CSS Battery Icon */}
              <div className="relative flex items-center">
                {/* Battery Body */}
                <div className="w-48 h-24 border-4 border-gray-200 rounded-[20px] p-1.5 relative bg-white shadow-inner flex overflow-hidden">
                  {/* Dynamic Charge Fill */}
                  <div
                    className={`h-full rounded-xl transition-all duration-1000 ease-in-out relative overflow-hidden ${batTheme.bg} ${batTheme.shadow}`}
                    style={{ width: `${batteryData.level}%` }}
                  >
                    {/* Glass glare effect on the battery fill */}
                    <div className="absolute top-0 left-0 w-full h-1/2 bg-white/20"></div>
                    {/* Charging animation stripes */}
                    {batteryData.charging && (
                      <div className="absolute top-0 left-0 bottom-0 right-0 w-full h-full bg-[linear-gradient(45deg,rgba(255,255,255,0.15)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.15)_50%,rgba(255,255,255,0.15)_75%,transparent_75%,transparent)] bg-size-[20px_20px] animate-[moveStripe_1s_linear_infinite]"></div>
                    )}
                  </div>
                </div>
                {/* Battery Tip */}
                <div className="w-3 h-10 bg-gray-200 rounded-r-md ml-1"></div>
              </div>

              {/* Numerical Metrics */}
              <div className="text-center sm:text-left">
                <h2 className="text-6xl font-black text-gray-900 tracking-tighter flex items-start justify-center sm:justify-start">
                  {batteryData.level}
                  <span className="text-2xl text-gray-400 mt-2 ml-1">%</span>
                </h2>

                <div className="mt-4 space-y-2">
                  {batteryData.charging ? (
                    <p className="text-sm font-bold text-green-600 flex items-center justify-center sm:justify-start gap-2">
                      <FaBolt /> Charging actively
                    </p>
                  ) : (
                    <p className="text-sm font-bold text-gray-500 flex items-center justify-center sm:justify-start gap-2">
                      <FaBatteryFull className="text-gray-400" /> Discharging
                    </p>
                  )}

                  {/* Time Estimates */}
                  <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100 inline-block">
                    {batteryData.charging
                      ? `Full in: ${formatTime(batteryData.chargingTime)}`
                      : `Empty in: ${formatTime(batteryData.dischargingTime)}`}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Display Resolution Widget - Spans 5 cols */}
        <div className="lg:col-span-5 bg-linear-to-br from-gray-900 to-gray-800 p-6 sm:p-8 rounded-4xl shadow-[0_20px_40px_rgba(0,0,0,0.2)] text-white flex flex-col relative overflow-hidden group">
          <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-[#eb2a2d] blur-[80px] opacity-20 rounded-full pointer-events-none group-hover:scale-150 transition-transform duration-700"></div>

          <div className="flex items-center gap-3 mb-6 relative z-10">
            <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
              <FaDesktop className="text-[#eb2a2d]" size={20} />
            </div>
            <h3 className="font-bold text-gray-200 text-lg">Primary Display</h3>
          </div>

          <div className="flex-1 flex flex-col justify-center relative z-10">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
              Native Resolution
            </p>
            <div className="flex items-end gap-2 mb-8">
              <h2 className="text-5xl font-black tracking-tighter text-transparent bg-clip-text bg-linear-to-b from-white to-gray-400">
                {displayData.width}
                <span className="text-2xl text-gray-500 font-bold mx-2">x</span>
                {displayData.height}
              </h2>
            </div>

            {/* Visual Screen Proportion Box */}
            <div className="w-full h-24 border-2 border-white/20 rounded-xl bg-white/5 backdrop-blur-sm flex items-center justify-center mb-6 relative overflow-hidden">
              <div className="absolute inset-0 bg-linear-to-br from-transparent to-white/5"></div>
              <span className="text-xs font-bold text-gray-400 font-mono tracking-widest">
                {displayData.availWidth} x {displayData.availHeight} (Usable)
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/10 backdrop-blur-md p-4 rounded-[20px] border border-white/10 flex items-center gap-3">
                <FaPalette className="text-blue-400 text-xl opacity-80" />
                <div>
                  <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">
                    Color Depth
                  </p>
                  <p className="text-sm font-bold text-white">
                    {displayData.colorDepth}-Bit
                  </p>
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-md p-4 rounded-[20px] border border-white/10 flex items-center gap-3">
                <FaExpandArrowsAlt className="text-green-400 text-xl opacity-80" />
                <div>
                  <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">
                    Pixel Ratio
                  </p>
                  <p className="text-sm font-bold text-white">
                    {displayData.pixelRatio}x
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Display Alert / Info Banner - Full width */}
        <div className="lg:col-span-12 bg-white/70 backdrop-blur-xl p-5 sm:p-6 rounded-3xl border border-white shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
          <div className="p-3 bg-yellow-50 text-yellow-500 rounded-full shrink-0">
            <FaExclamationTriangle size={18} />
          </div>
          <div>
            <h4 className="font-bold text-gray-800 text-sm">
              Hardware Acceleration
            </h4>
            <p className="text-xs font-medium text-gray-500 mt-0.5">
              Display rendering is accelerated via Chromium Engine. Physical
              monitor size and external GPU metrics require advanced system
              integrations.
            </p>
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

      {/* Global Style for Battery Charging Animation */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
        @keyframes moveStripe {
          0% { background-position: 0 0; }
          100% { background-position: 40px 0; }
        }
      `,
        }}
      />
    </div>
  );
}

export default DisplayAndBattery;
