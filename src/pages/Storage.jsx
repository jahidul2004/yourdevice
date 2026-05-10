import React, { useState, useEffect } from "react";
import {
  FaHdd,
  FaDatabase,
  FaChevronDown,
  FaServer,
  FaFolderOpen,
  FaExclamationCircle,
  FaCheckCircle,
} from "react-icons/fa";
import { MdSdStorage } from "react-icons/md";

/**
 * Initialize Node.js native modules.
 * OS module for platform detection, Child Process for executing native system commands.
 */
const os = window.require ? window.require("os") : null;
const { exec } = window.require
  ? window.require("child_process")
  : { exec: null };

function Storage() {
  const [showScrollIcon, setShowScrollIcon] = useState(true);
  const [drives, setDrives] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!os || !exec) return;

    /**
     * Fetch storage capacity directly from the operating system via command line.
     * Implements cross-platform support (Windows WMIC & Unix DF).
     */
    const fetchStorageData = () => {
      const platform = os.platform();

      if (platform === "win32") {
        // Windows: Utilize WMIC to fetch logical disk properties
        exec("wmic logicaldisk get caption,freespace,size", (error, stdout) => {
          if (error) {
            console.error("Critical: Failed to execute WMIC command.", error);
            setLoading(false);
            return;
          }

          // Parse console output into structured JSON
          const lines = stdout.trim().split("\n").slice(1);
          const parsedDrives = lines
            .map((line) => {
              const parts = line.trim().split(/\s+/);
              if (parts.length >= 3) {
                const [caption, free, total] = parts;
                const totalBytes = parseInt(total);
                const freeBytes = parseInt(free);

                if (isNaN(totalBytes) || isNaN(freeBytes)) return null;

                const usedBytes = totalBytes - freeBytes;
                const usedPercentage = ((usedBytes / totalBytes) * 100).toFixed(
                  1,
                );

                return {
                  name: caption, // e.g., C:
                  total: totalBytes,
                  free: freeBytes,
                  used: usedBytes,
                  percentage: parseFloat(usedPercentage),
                };
              }
              return null;
            })
            .filter(Boolean); // Remove null entries

          setDrives(parsedDrives);
          setLoading(false);
        });
      } else {
        // macOS / Linux: Utilize 'df' command for filesystem disk space usage
        exec("df -k", (error, stdout) => {
          if (error) {
            console.error("Critical: Failed to execute DF command.", error);
            setLoading(false);
            return;
          }

          const lines = stdout.trim().split("\n").slice(1);
          const parsedDrives = lines
            .map((line) => {
              const parts = line.trim().split(/\s+/);
              // Ignore system/virtual loopback interfaces
              if (parts.length >= 6 && parts[0].startsWith("/dev/")) {
                const totalBytes = parseInt(parts[1]) * 1024;
                const usedBytes = parseInt(parts[2]) * 1024;
                const freeBytes = parseInt(parts[3]) * 1024;

                if (isNaN(totalBytes) || isNaN(freeBytes)) return null;

                return {
                  name: parts[5], // Mount point (e.g., /)
                  fs: parts[0],
                  total: totalBytes,
                  free: freeBytes,
                  used: usedBytes,
                  percentage: parseFloat(
                    ((usedBytes / totalBytes) * 100).toFixed(1),
                  ),
                };
              }
              return null;
            })
            .filter(Boolean);

          setDrives(parsedDrives);
          setLoading(false);
        });
      }
    };

    // Initial fetch
    fetchStorageData();

    // Storage doesn't fluctuate as fast as CPU, polling every 10 seconds is optimal
    const interval = setInterval(fetchStorageData, 10000);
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
   * Utility to dynamically format raw bytes into KB, MB, GB, or TB.
   */
  const formatBytes = (bytes) => {
    if (bytes === 0) return { value: "0", unit: "Bytes" };
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return {
      value: parseFloat((bytes / Math.pow(k, i)).toFixed(2)),
      unit: sizes[i],
    };
  };

  /**
   * Determine the health status and UI color based on volume usage.
   */
  const getStorageStatus = (percentage) => {
    if (percentage < 75)
      return {
        color: "#22c55e",
        bg: "bg-green-500",
        text: "Healthy",
        icon: <FaCheckCircle className="text-green-500" />,
      };
    if (percentage < 90)
      return {
        color: "#eab308",
        bg: "bg-yellow-500",
        text: "Warning",
        icon: <FaExclamationCircle className="text-yellow-500" />,
      };
    return {
      color: "#eb2a2d",
      bg: "bg-[#eb2a2d] animate-pulse",
      text: "Critical",
      icon: <FaExclamationCircle className="text-red-500" />,
    };
  };

  // Render an alert state if the application is not executed within the Electron ecosystem
  if (!os || !exec) {
    return (
      <div className="flex flex-col items-center justify-center h-full w-full text-center p-8">
        <div className="bg-white/80 backdrop-blur-xl p-10 rounded-4xl border border-red-100 shadow-[0_20px_50px_rgba(235,42,45,0.1)] max-w-md">
          <FaHdd className="text-[#eb2a2d] text-6xl mx-auto mb-4 animate-bounce" />
          <h2 className="text-2xl font-extrabold text-gray-800 mb-2">
            Hardware Access Denied
          </h2>
          <p className="text-gray-500 font-medium text-sm leading-relaxed">
            Storage metrics require native file system access. Please launch
            this interface via the Electron application.
          </p>
        </div>
      </div>
    );
  }

  // Calculate global aggregate storage volume
  const totalAggregateBytes = drives.reduce(
    (acc, drive) => acc + drive.total,
    0,
  );
  const usedAggregateBytes = drives.reduce((acc, drive) => acc + drive.used, 0);
  const globalPercentage =
    totalAggregateBytes > 0
      ? ((usedAggregateBytes / totalAggregateBytes) * 100).toFixed(1)
      : 0;

  const aggregateTotal = formatBytes(totalAggregateBytes);
  const aggregateUsed = formatBytes(usedAggregateBytes);

  return (
    // Main Scrollable Container: Hides scrollbar completely
    <div
      onScroll={handleScroll}
      className="relative h-full w-full overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none'] pb-12"
    >
      {/* Decorative Background Glows for Glassmorphism */}
      <div className="absolute top-10 left-20 w-87.5 h-87.5 bg-linear-to-br from-indigo-200/40 to-transparent rounded-full blur-[100px] pointer-events-none -z-10"></div>
      <div className="absolute bottom-10 right-10 w-100 h-100 bg-linear-to-tr from-[#eb2a2d]/20 to-transparent rounded-full blur-[120px] pointer-events-none -z-10"></div>

      {/* Header Section */}
      <div className="mb-10 pl-4 border-l-4 border-[#eb2a2d] relative z-10">
        <h1 className="text-4xl sm:text-5xl font-extrabold bg-clip-text text-transparent bg-linear-to-r from-gray-900 to-gray-600 tracking-tight pb-1">
          Storage Architecture
        </h1>
        <p className="text-gray-500 mt-1 font-semibold text-sm sm:text-base">
          Logical drive partitions, volume capacity, and localized filesystem
          metrics.
        </p>
      </div>

      {loading ? (
        // Elegant Loading Skeleton
        <div className="flex items-center justify-center py-20 relative z-10">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 border-4 border-red-100 border-t-[#eb2a2d] rounded-full animate-spin"></div>
            <p className="text-gray-500 font-bold uppercase tracking-widest text-xs animate-pulse">
              Scanning File Systems...
            </p>
          </div>
        </div>
      ) : (
        /* Responsive Grid Layout */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">
          {/* Aggregate Storage Hero Widget - Spans full width */}
          <div className="lg:col-span-12 bg-white/70 backdrop-blur-2xl p-6 sm:p-8 rounded-4xl border border-white shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_40px_rgba(235,42,45,0.06)] transition-shadow duration-500 flex flex-col md:flex-row items-center md:items-start gap-6 sm:gap-8 group overflow-hidden relative">
            {/* Abstract geometric background */}
            <div className="absolute -right-20 -bottom-20 w-64 h-64 border-40 border-[#eb2a2d]/5 rounded-full z-0 group-hover:scale-110 transition-transform duration-700"></div>

            <div className="p-6 bg-linear-to-br from-indigo-900 to-gray-900 rounded-[28px] shadow-xl border border-gray-700 shrink-0 group-hover:-rotate-3 transition-transform duration-500 relative z-10">
              <FaDatabase className="text-indigo-400 text-5xl sm:text-6xl drop-shadow-md" />
            </div>

            <div className="text-center md:text-left flex-1 w-full relative z-10">
              <div className="inline-block bg-red-50 text-[#eb2a2d] px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-red-100 mb-3">
                Global Volume Capacity
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center md:justify-start gap-2 sm:gap-4 mb-4">
                <h2 className="text-4xl sm:text-5xl font-black text-gray-900 tracking-tight">
                  {aggregateTotal.value}{" "}
                  <span className="text-2xl text-gray-500">
                    {aggregateTotal.unit}
                  </span>
                </h2>
                <span className="hidden sm:block text-gray-300 text-3xl">
                  /
                </span>
                <p className="text-xl sm:text-2xl font-bold text-gray-400">
                  {drives.length} Active Drives
                </p>
              </div>

              <div className="w-full bg-gray-200/50 rounded-full h-4 sm:h-5 overflow-hidden shadow-inner border border-gray-100">
                <div
                  className="h-full rounded-full transition-all duration-1000 ease-in-out relative overflow-hidden bg-[#eb2a2d]"
                  style={{ width: `${globalPercentage}%` }}
                >
                  <div className="absolute top-0 left-0 bottom-0 right-0 w-full h-full bg-linear-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-[shimmer_2s_infinite]"></div>
                </div>
              </div>

              <div className="flex justify-between items-center mt-2 px-1">
                <span className="text-[11px] font-black text-gray-500 uppercase tracking-widest">
                  {aggregateUsed.value} {aggregateUsed.unit} Used
                </span>
                <span className="text-[11px] font-black text-[#eb2a2d] uppercase tracking-widest">
                  {globalPercentage}% Load
                </span>
              </div>
            </div>
          </div>

          {/* Individual Drive Partitions Grid */}
          <div className="lg:col-span-12">
            <h3 className="font-extrabold text-gray-800 text-xl mb-6 flex items-center gap-3">
              <div className="p-2 bg-gray-100 rounded-lg">
                <FaFolderOpen className="text-gray-600" />
              </div>
              Logical Partitions
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {drives.map((drive, index) => {
                const total = formatBytes(drive.total);
                const free = formatBytes(drive.free);
                const used = formatBytes(drive.used);
                const status = getStorageStatus(drive.percentage);

                return (
                  <div
                    key={index}
                    className="bg-white/80 backdrop-blur-xl p-6 rounded-[28px] border border-gray-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-lg transition-all duration-300"
                  >
                    <div className="flex justify-between items-start mb-5">
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-gray-50 rounded-2xl border border-gray-200 shadow-sm">
                          <MdSdStorage className="text-gray-700 text-2xl" />
                        </div>
                        <div>
                          <h4 className="font-black text-gray-900 text-2xl tracking-tight">
                            {drive.name}
                          </h4>
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1 mt-0.5">
                            <FaServer className="text-gray-300" /> Local Volume
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                        {status.icon}
                        <span
                          className="text-[10px] font-black uppercase tracking-widest"
                          style={{ color: status.color }}
                        >
                          {status.text}
                        </span>
                      </div>
                    </div>

                    {/* Interactive Progress Bar */}
                    <div className="mb-4">
                      <div className="flex justify-between items-end mb-2">
                        <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                          Capacity
                        </span>
                        <span className="text-lg font-black text-gray-800">
                          {drive.percentage}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden shadow-inner">
                        <div
                          className={`h-full rounded-full transition-all duration-1000 ease-in-out ${status.bg}`}
                          style={{ width: `${drive.percentage}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Detailed Data Blocks */}
                    <div className="grid grid-cols-2 gap-3 mt-5 pt-5 border-t border-gray-100">
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Allocated Space
                        </p>
                        <p className="text-lg font-black text-gray-700">
                          {used.value}{" "}
                          <span className="text-xs text-gray-500">
                            {used.unit}
                          </span>
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Available Free
                        </p>
                        <p className="text-lg font-black text-green-600">
                          {free.value}{" "}
                          <span className="text-xs text-green-500/70">
                            {free.unit}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Floating Scroll Down Indicator */}
      <div
        className={`fixed bottom-6 left-1/2 transform -translate-x-1/2 transition-all duration-500 z-50 ${
          showScrollIcon && !loading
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

export default Storage;
