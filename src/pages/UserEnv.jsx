import React, { useState, useEffect } from "react";
import {
  FaUserCircle,
  FaFolderOpen,
  FaTerminal,
  FaIdBadge,
  FaChevronDown,
  FaCopy,
  FaCheck,
  FaShieldAlt,
} from "react-icons/fa";

/**
 * Safely initialize the Node.js OS module.
 * Provides a fallback for standard browser environments to prevent crashes.
 */
const os = window.require ? window.require("os") : null;

function UserEnv() {
  const [showScrollIcon, setShowScrollIcon] = useState(true);
  const [copiedPath, setCopiedPath] = useState(null);
  const [envData, setEnvData] = useState({
    username: "Unknown",
    uid: "N/A",
    gid: "N/A",
    shell: "Not Specified",
    homedir: "Unknown Path",
    tmpdir: "Unknown Path",
  });

  useEffect(() => {
    if (!os) return;

    /**
     * Fetch user environment details on component mount.
     * Wrapped in a try-catch to ensure graceful error handling across different OS permissions.
     */
    try {
      const userInfo = os.userInfo();
      setEnvData({
        username: userInfo.username || "System User",
        uid: userInfo.uid !== undefined ? userInfo.uid : "N/A",
        gid: userInfo.gid !== undefined ? userInfo.gid : "N/A",
        shell: userInfo.shell || "Default OS Shell", // Windows often returns null for shell
        homedir: os.homedir(),
        tmpdir: os.tmpdir(),
      });
    } catch (error) {
      console.error(
        "Critical: Failed to retrieve user environment variables.",
        error,
      );
    }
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
   * Utility function to copy paths to the system clipboard and show a temporary success state.
   */
  const copyToClipboard = (text, type) => {
    navigator.clipboard.writeText(text);
    setCopiedPath(type);
    setTimeout(() => {
      setCopiedPath(null);
    }, 2000);
  };

  // Render an alert state if the application is not executed within the Electron ecosystem
  if (!os) {
    return (
      <div className="flex flex-col items-center justify-center h-full w-full text-center p-8">
        <div className="bg-white/80 backdrop-blur-xl p-10 rounded-4xl border border-red-100 shadow-[0_20px_50px_rgba(235,42,45,0.1)] max-w-md">
          <FaUserCircle className="text-[#eb2a2d] text-6xl mx-auto mb-4 animate-bounce" />
          <h2 className="text-2xl font-extrabold text-gray-800 mb-2">
            Hardware Access Denied
          </h2>
          <p className="text-gray-500 font-medium text-sm leading-relaxed">
            User environment metrics require Node.js runtime permissions. Please
            launch this interface via the Electron application.
          </p>
        </div>
      </div>
    );
  }

  return (
    // Main Scrollable Container: Hides scrollbar completely
    <div
      onScroll={handleScroll}
      className="relative h-full w-full overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none'] pb-12"
    >
      {/* Decorative Background Glows for Glassmorphism */}
      <div className="absolute top-0 right-20 w-100 h-100 bg-linear-to-bl from-[#eb2a2d]/20 to-transparent rounded-full blur-[100px] pointer-events-none -z-10"></div>
      <div className="absolute bottom-20 left-10 w-87.5 h-87.5 bg-linear-to-tr from-orange-200/40 to-transparent rounded-full blur-[100px] pointer-events-none -z-10"></div>

      {/* Header Section */}
      <div className="mb-10 pl-4 border-l-4 border-[#eb2a2d] relative z-10">
        <h1 className="text-4xl sm:text-5xl font-extrabold bg-clip-text text-transparent bg-linear-to-r from-gray-900 to-gray-600 tracking-tight pb-1">
          User Environment
        </h1>
        <p className="text-gray-500 mt-1 font-semibold text-sm sm:text-base">
          Active session identity, security identifiers, and core directory
          paths.
        </p>
      </div>

      {/* Responsive Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">
        {/* User Identity Hero Card - Spans 5 cols on large screens */}
        <div className="lg:col-span-5 bg-linear-to-br from-white/90 to-white/50 backdrop-blur-2xl p-8 rounded-4xl border border-white shadow-[0_8px_30px_rgba(0,0,0,0.04)] flex flex-col items-center justify-center text-center relative overflow-hidden group">
          {/* Abstract glowing ring behind avatar */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 h-48 border-2 border-[#eb2a2d]/20 rounded-full animate-[spin_10s_linear_infinite] pointer-events-none"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-56 h-56 border border-[#eb2a2d]/10 rounded-full animate-[spin_15s_linear_infinite_reverse] pointer-events-none"></div>

          <div className="relative mb-6">
            <div className="w-32 h-32 bg-linear-to-br from-[#eb2a2d] to-red-800 rounded-full p-1 shadow-xl shadow-red-500/30 group-hover:scale-105 transition-transform duration-500">
              <div className="w-full h-full bg-white rounded-full flex items-center justify-center">
                <FaUserCircle className="text-gray-200 text-7xl" />
              </div>
            </div>
            {/* Active Status Badge */}
            <div className="absolute bottom-1 right-3 w-6 h-6 bg-green-500 border-4 border-white rounded-full shadow-sm"></div>
          </div>

          <div className="inline-block bg-red-50 text-[#eb2a2d] px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-red-100 mb-2">
            Local Administrator / User
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-gray-900 tracking-tight break-all">
            {envData.username}
          </h2>
          <p className="text-sm font-bold text-gray-400 mt-2 flex items-center gap-2">
            <FaShieldAlt className="text-gray-300" /> Active Session
            Authenticated
          </p>
        </div>

        {/* Security Identifiers & Shell Widget - Spans 7 cols */}
        <div className="lg:col-span-7 bg-linear-to-br from-gray-900 to-gray-800 p-6 sm:p-8 rounded-4xl shadow-[0_20px_40px_rgba(0,0,0,0.2)] text-white flex flex-col justify-center relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-blue-500 blur-[80px] opacity-20 rounded-full pointer-events-none"></div>

          <div className="flex items-center gap-3 mb-8 relative z-10">
            <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
              <FaIdBadge className="text-blue-300" size={20} />
            </div>
            <div>
              <h3 className="font-bold text-gray-200 text-lg">
                Security Identifiers
              </h3>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                System Access Tokens
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 relative z-10">
            <div className="bg-white/10 backdrop-blur-md p-5 rounded-3xl border border-white/10 hover:bg-white/15 transition-colors">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                User ID (UID)
              </p>
              <p className="text-3xl font-black text-white font-mono">
                {envData.uid}
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-md p-5 rounded-3xl border border-white/10 hover:bg-white/15 transition-colors">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                Group ID (GID)
              </p>
              <p className="text-3xl font-black text-white font-mono">
                {envData.gid}
              </p>
            </div>
            <div className="sm:col-span-2 bg-white/10 backdrop-blur-md p-5 rounded-3xl border border-white/10 hover:bg-white/15 transition-colors flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                  Default Command Shell
                </p>
                <p className="text-lg font-bold text-white font-mono truncate max-w-50 sm:max-w-xs">
                  {envData.shell}
                </p>
              </div>
              <FaTerminal className="text-gray-500 text-3xl opacity-50" />
            </div>
          </div>
        </div>

        {/* Directory Paths Widget - Full width */}
        <div className="lg:col-span-12 bg-white/70 backdrop-blur-xl p-6 sm:p-8 rounded-4xl border border-white shadow-[0_8px_30px_rgba(0,0,0,0.04)] mt-2">
          <h3 className="font-extrabold text-gray-800 text-xl mb-6 flex items-center gap-3">
            <div className="p-2 bg-red-50 text-[#eb2a2d] rounded-lg border border-red-100">
              <FaFolderOpen />
            </div>
            Core System Directories
          </h3>

          <div className="space-y-4">
            {/* Home Directory Copy Card */}
            <div className="bg-white p-2 sm:p-3 rounded-3xl border border-gray-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 transition-all hover:border-red-200 hover:shadow-md group">
              <div className="flex items-center gap-4 w-full sm:w-auto px-4 pt-2 sm:pt-0">
                <div className="hidden sm:flex w-12 h-12 bg-blue-50 text-blue-500 rounded-full items-center justify-center shrink-0">
                  <FaFolderOpen size={20} />
                </div>
                <div className="flex-1 overflow-hidden">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">
                    Home Directory
                  </p>
                  <p className="text-sm sm:text-base font-bold text-gray-700 font-mono truncate">
                    {envData.homedir}
                  </p>
                </div>
              </div>

              <button
                onClick={() => copyToClipboard(envData.homedir, "home")}
                className={`w-full sm:w-auto px-6 py-4 sm:py-3 rounded-[18px] font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                  copiedPath === "home"
                    ? "bg-green-500 text-white shadow-lg shadow-green-500/30"
                    : "bg-gray-50 text-gray-600 hover:bg-[#eb2a2d] hover:text-white"
                }`}
              >
                {copiedPath === "home" ? (
                  <>
                    <FaCheck /> Copied
                  </>
                ) : (
                  <>
                    <FaCopy /> Copy Path
                  </>
                )}
              </button>
            </div>

            {/* Temporary Directory Copy Card */}
            <div className="bg-white p-2 sm:p-3 rounded-3xl border border-gray-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 transition-all hover:border-red-200 hover:shadow-md group">
              <div className="flex items-center gap-4 w-full sm:w-auto px-4 pt-2 sm:pt-0">
                <div className="hidden sm:flex w-12 h-12 bg-orange-50 text-orange-500 rounded-full items-center justify-center shrink-0">
                  <FaFolderOpen size={20} />
                </div>
                <div className="flex-1 overflow-hidden">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">
                    Temporary Files (Temp)
                  </p>
                  <p className="text-sm sm:text-base font-bold text-gray-700 font-mono truncate">
                    {envData.tmpdir}
                  </p>
                </div>
              </div>

              <button
                onClick={() => copyToClipboard(envData.tmpdir, "temp")}
                className={`w-full sm:w-auto px-6 py-4 sm:py-3 rounded-[18px] font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                  copiedPath === "temp"
                    ? "bg-green-500 text-white shadow-lg shadow-green-500/30"
                    : "bg-gray-50 text-gray-600 hover:bg-[#eb2a2d] hover:text-white"
                }`}
              >
                {copiedPath === "temp" ? (
                  <>
                    <FaCheck /> Copied
                  </>
                ) : (
                  <>
                    <FaCopy /> Copy Path
                  </>
                )}
              </button>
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

export default UserEnv;
