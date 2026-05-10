import React, { useState, useEffect } from "react";
import {
  FaDesktop,
  FaRegClock,
  FaMicrochip,
  FaInfoCircle,
  FaWindows,
  FaApple,
  FaLinux,
  FaCogs,
  FaServer,
  FaChevronDown,
} from "react-icons/fa";
import { MdOutlineComputer } from "react-icons/md";

/**
 * Initialize the Node.js OS module gracefully.
 * Prevents application crashes if accessed directly via a standard web browser.
 */
const os = window.require ? window.require("os") : null;

function System() {
  const [uptime, setUptime] = useState(os ? os.uptime() : 0);
  const [showScrollIcon, setShowScrollIcon] = useState(true);
  const [sysInfo, setSysInfo] = useState({
    hostname: "Unknown",
    platform: "Unknown",
    arch: "Unknown",
    release: "Unknown",
    version: "Unknown",
    type: "Unknown",
    endianness: "Unknown",
    machine: "Unknown",
  });

  useEffect(() => {
    if (!os) return;

    /**
     * Fetch static system parameters on component mount.
     * Wrapped in a try-catch block to ensure backward compatibility with older Node versions.
     */
    try {
      setSysInfo({
        hostname: os.hostname(),
        platform: os.platform(),
        arch: os.arch(),
        release: os.release(),
        version: os.version ? os.version() : "Not Available",
        type: os.type(),
        endianness: os.endianness(),
        machine: os.machine ? os.machine() : "Not Available",
      });
    } catch (error) {
      console.error(
        "Critical: Failed to retrieve system hardware specifications.",
        error,
      );
    }

    /**
     * Establish a 1-second interval to dynamically track system uptime.
     */
    const interval = setInterval(() => {
      try {
        setUptime(os.uptime());
      } catch (err) {
        console.error("Warning: Uptime tracking synchronization failed.", err);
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
   * Parse raw uptime seconds into an elegant UI grid containing Days, Hours, Minutes, and Seconds.
   */
  const formatUptime = (seconds) => {
    const days = Math.floor(seconds / (3600 * 24));
    const hours = Math.floor((seconds % (3600 * 24)) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    const timeUnits = [
      { label: "Days", value: days },
      { label: "Hrs", value: hours },
      { label: "Min", value: minutes },
      { label: "Sec", value: secs, isLive: true },
    ];

    return (
      <div className="grid grid-cols-4 gap-2 sm:gap-4 mt-5">
        {timeUnits.map((unit, index) => (
          <div
            key={index}
            className="flex flex-col items-center justify-center bg-linear-to-b from-white to-gray-50/80 backdrop-blur-md px-2 py-3 sm:py-4 rounded-2xl border border-red-100/50 shadow-[0_8px_16px_rgba(235,42,45,0.06)] transform transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_24px_rgba(235,42,45,0.12)]"
          >
            <span
              className={`text-xl sm:text-3xl font-black text-[#eb2a2d] ${unit.isLive ? "animate-pulse" : ""}`}
            >
              {unit.value < 10 ? `0${unit.value}` : unit.value}
            </span>
            <span className="text-[9px] sm:text-[11px] uppercase font-bold tracking-widest text-gray-400 mt-1">
              {unit.label}
            </span>
          </div>
        ))}
      </div>
    );
  };

  /**
   * Dynamically render the platform-specific branding icon.
   */
  const getPlatformIcon = () => {
    switch (sysInfo.platform) {
      case "win32":
        return (
          <FaWindows className="text-[#00a4ef] text-5xl sm:text-7xl drop-shadow-lg" />
        );
      case "darwin":
        return (
          <FaApple className="text-gray-800 text-5xl sm:text-7xl drop-shadow-lg" />
        );
      case "linux":
        return (
          <FaLinux className="text-yellow-500 text-5xl sm:text-7xl drop-shadow-lg" />
        );
      default:
        return (
          <FaDesktop className="text-[#eb2a2d] text-5xl sm:text-7xl drop-shadow-lg" />
        );
    }
  };

  /**
   * Format the internal platform string into a human-readable OS title.
   */
  const getPlatformName = () => {
    switch (sysInfo.platform) {
      case "win32":
        return "Windows";
      case "darwin":
        return "macOS";
      case "linux":
        return "Linux";
      default:
        return sysInfo.platform;
    }
  };

  // Render an alert state if the application is not executed within the Electron ecosystem
  if (!os) {
    return (
      <div className="flex flex-col items-center justify-center h-full w-full text-center p-8">
        <div className="bg-white/80 backdrop-blur-xl p-10 rounded-4xl border border-red-100 shadow-[0_20px_50px_rgba(235,42,45,0.1)] max-w-md">
          <FaInfoCircle className="text-[#eb2a2d] text-6xl mx-auto mb-4 animate-bounce" />
          <h2 className="text-2xl font-extrabold text-gray-800 mb-2">
            Execution Context Error
          </h2>
          <p className="text-gray-500 font-medium text-sm leading-relaxed">
            Direct hardware access requires the Node.js runtime. Please launch
            this interface via the Electron binary.
          </p>
        </div>
      </div>
    );
  }

  return (
    // Main Scrollable Container: Hides scrollbar completely while keeping scroll functionality intact
    <div
      onScroll={handleScroll}
      className="relative h-full w-full overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none'] pb-12"
    >
      {/* Decorative Background Glows */}
      <div className="absolute top-0 right-0 w-125 h-125 bg-linear-to-bl from-red-200/40 to-transparent rounded-full blur-[100px] pointer-events-none -z-10"></div>
      <div className="absolute bottom-40 left-10 w-75 h-75 bg-linear-to-tr from-blue-200/30 to-transparent rounded-full blur-[80px] pointer-events-none -z-10"></div>

      {/* Header Section */}
      <div className="mb-10 pl-4 border-l-4 border-[#eb2a2d] relative z-10">
        <h1 className="text-4xl sm:text-5xl font-extrabold bg-clip-text text-transparent bg-linear-to-r from-gray-900 to-gray-500 tracking-tight pb-1">
          System Identity
        </h1>
        <p className="text-gray-500 mt-1 font-semibold text-sm sm:text-base">
          A comprehensive architectural breakdown of your local environment.
        </p>
      </div>

      {/* Responsive Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">
        {/* Hero Identity Widget - Spans full width on medium, 8 cols on large screens */}
        <div className="lg:col-span-8 bg-white/70 backdrop-blur-2xl p-6 sm:p-8 rounded-4xl border border-white shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_40px_rgba(235,42,45,0.06)] transition-shadow duration-500 flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:gap-8 group">
          <div className="p-6 bg-linear-to-br from-white to-gray-50 rounded-[28px] shadow-inner border border-gray-100 shrink-0 group-hover:scale-105 transition-transform duration-500">
            {getPlatformIcon()}
          </div>

          <div className="text-center sm:text-left flex-1 w-full">
            <div className="inline-block bg-red-50 text-[#eb2a2d] px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-red-100 mb-3">
              Primary Host
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 tracking-tight break-all">
              {sysInfo.hostname}
            </h2>

            <div className="flex flex-col sm:flex-row flex-wrap items-center sm:items-start justify-center sm:justify-start gap-3 mt-5">
              <span className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl text-sm font-bold text-gray-600 shadow-sm border border-gray-100 w-full sm:w-auto justify-center">
                <MdOutlineComputer className="text-[#eb2a2d]" size={18} />
                {getPlatformName()} OS
              </span>
              <span className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl text-sm font-bold text-gray-600 shadow-sm border border-gray-100 w-full sm:w-auto justify-center">
                <FaCogs className="text-[#eb2a2d]" size={16} />
                Type: {sysInfo.type}
              </span>
            </div>
          </div>
        </div>

        {/* System Architecture Widget - Spans 4 cols on large screens */}
        <div className="lg:col-span-4 bg-linear-to-br from-gray-900 to-gray-800 p-6 sm:p-8 rounded-4xl shadow-[0_20px_40px_rgba(0,0,0,0.2)] text-white flex flex-col justify-between relative overflow-hidden">
          {/* Abstract glowing overlay inside the dark card */}
          <div className="absolute -right-10 -top-10 w-40 h-40 bg-[#eb2a2d] blur-[60px] opacity-30 rounded-full"></div>

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
                <FaMicrochip className="text-blue-300" size={20} />
              </div>
              <h3 className="font-bold text-gray-200 text-lg">Architecture</h3>
            </div>

            <h2 className="text-5xl sm:text-6xl font-black tracking-tighter mb-2 text-transparent bg-clip-text bg-linear-to-b from-white to-gray-400">
              {sysInfo.arch}
            </h2>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
              Instruction Set
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-8 pt-6 border-t border-white/10 relative z-10">
            <div>
              <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                Endianness
              </p>
              <p className="text-sm font-bold text-white truncate">
                {sysInfo.endianness}
              </p>
            </div>
            <div>
              <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                Machine
              </p>
              <p className="text-sm font-bold text-white truncate">
                {sysInfo.machine}
              </p>
            </div>
          </div>
        </div>

        {/* Live Uptime Widget - Full width on mobile, half on large */}
        <div className="lg:col-span-6 bg-white/80 backdrop-blur-xl p-6 sm:p-8 rounded-4xl border border-white shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-2">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-red-50 text-[#eb2a2d] rounded-2xl border border-red-100">
                <FaRegClock size={20} />
              </div>
              <div>
                <h3 className="font-extrabold text-gray-800 text-lg">
                  System Uptime
                </h3>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  Live Operation Metric
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50/80 rounded-full border border-green-100">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
              </span>
              <span className="text-[10px] font-black text-green-700 uppercase tracking-widest">
                Active
              </span>
            </div>
          </div>
          {formatUptime(uptime)}
        </div>

        {/* Core Release Details Widget - Full width on mobile, half on large */}
        <div className="lg:col-span-6 bg-white/80 backdrop-blur-xl p-6 sm:p-8 rounded-4xl border border-white shadow-[0_8px_30px_rgba(0,0,0,0.04)] flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-blue-50 text-blue-500 rounded-2xl border border-blue-100">
              <FaServer size={20} />
            </div>
            <h3 className="font-extrabold text-gray-800 text-lg">
              Kernel Specifications
            </h3>
          </div>

          <div className="space-y-3">
            <div className="bg-white px-5 py-4 rounded-[20px] shadow-sm border border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 transition-colors hover:border-gray-200">
              <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest">
                Release Build
              </span>
              <span className="text-base sm:text-lg font-bold text-gray-800 break-all">
                {sysInfo.release}
              </span>
            </div>
            <div className="bg-white px-5 py-4 rounded-[20px] shadow-sm border border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 transition-colors hover:border-gray-200">
              <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest">
                Core Version
              </span>
              <span
                className="text-sm font-bold text-gray-700 truncate w-full sm:w-auto sm:max-w-50"
                title={sysInfo.version}
              >
                {sysInfo.version}
              </span>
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

export default System;
