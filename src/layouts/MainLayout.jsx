import React, { useState, useRef } from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  FaLaptopCode,
  FaMicrochip,
  FaMemory,
  FaNetworkWired,
  FaHdd,
  FaUserCircle,
  FaBatteryHalf,
  FaChevronDown,
} from "react-icons/fa";

function MainLayout() {
  const [showNavScroll, setShowNavScroll] = useState(true);
  const navRef = useRef(null);

  /**
   * Monitor scroll events within the sidebar navigation.
   * Hides the scroll indicator icon when the user scrolls down.
   */
  const handleNavScroll = () => {
    if (navRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = navRef.current;
      // Hide icon if scrolled down more than 20px or if content doesn't overflow
      if (scrollTop > 20 || scrollHeight <= clientHeight) {
        setShowNavScroll(false);
      } else {
        setShowNavScroll(true);
      }
    }
  };

  /**
   * Dynamic styling for navigation links.
   * Implements an Android-inspired rounded design with glassmorphism interactions.
   * Automatically adjusts padding and alignment for collapsed states.
   */
  const navStyles = ({ isActive }) =>
    `flex items-center justify-center lg:justify-start gap-0 lg:gap-4 px-0 lg:px-5 py-3.5 rounded-[20px] transition-all duration-300 font-semibold relative group w-14 h-14 lg:w-full lg:h-auto mx-auto lg:mx-0 ${
      isActive
        ? "bg-[#eb2a2d] text-white shadow-[0_8px_20px_rgba(235,42,45,0.3)] transform lg:scale-[1.02]"
        : "text-gray-500 hover:bg-white/60 hover:text-gray-900 hover:shadow-sm"
    }`;

  /**
   * Reusable Navigation Item Component.
   * Includes an interactive tooltip for the collapsed sidebar state.
   */
  const NavItem = ({ to, icon: Icon, label }) => (
    <NavLink to={to} className={navStyles}>
      <Icon size={20} className="shrink-0" />
      <span className="hidden lg:block whitespace-nowrap">{label}</span>

      {/* Floating Tooltip specifically designed for the collapsed state (< lg screens) */}
      <div className="absolute left-16 px-3 py-2 bg-gray-800 text-white text-xs font-bold rounded-[10px] opacity-0 group-hover:opacity-100 lg:hidden pointer-events-none transition-all duration-300 z-50 shadow-xl whitespace-nowrap translate-x-2 group-hover:translate-x-0">
        {label}
        {/* Tooltip Arrow pointing left */}
        <div className="absolute top-1/2 -left-1 transform -translate-y-1/2 border-y-4 border-y-transparent border-r-4 border-r-gray-800"></div>
      </div>
    </NavLink>
  );

  return (
    // Main Application Wrapper featuring an immersive glassmorphism background
    <div className="flex h-screen w-full bg-[#f8f9fa] p-4 sm:p-5 gap-5 relative overflow-hidden font-sans">
      {/* Abstract Background Blobs to enhance the translucent glass effect */}
      <div className="absolute top-[-10%] left-[-5%] w-125 h-125 bg-red-200/50 rounded-full mix-blend-multiply filter blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-5%] w-150 h-150 bg-blue-200/40 rounded-full mix-blend-multiply filter blur-[150px] pointer-events-none"></div>

      {/* Dynamic Sidebar Container (Collapsed on MD, Expanded on LG) */}
      <aside className="w-24 lg:w-72 transition-all duration-500 ease-in-out bg-white/50 backdrop-blur-2xl border border-white/80 rounded-4xl shadow-[0_8px_32px_rgba(0,0,0,0.03)] flex flex-col py-6 px-3 lg:px-6 z-20 shrink-0 relative">
        {/* Application Logo & Header */}
        <div className="flex items-center justify-center lg:justify-start gap-3 mb-8 lg:mb-10 px-1 mt-2">
          <div className="w-12 h-12 lg:w-10 lg:h-10 bg-linear-to-br from-red-500 to-[#eb2a2d] rounded-2xl lg:rounded-[14px] flex items-center justify-center shadow-lg shadow-red-500/30 transform rotate-3 shrink-0 transition-transform hover:rotate-0">
            <FaLaptopCode className="text-white text-2xl lg:text-xl transform -rotate-3 transition-transform hover:rotate-0" />
          </div>
          <h1 className="text-2xl font-extrabold text-gray-800 tracking-tight hidden lg:block overflow-hidden">
            Your<span className="text-[#eb2a2d]">Device</span>
          </h1>
        </div>

        {/* Scrollable Navigation Menu (Scrollbar hidden visually) */}
        <nav
          ref={navRef}
          onScroll={handleNavScroll}
          className="flex flex-col gap-3 flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none'] pb-10 relative"
        >
          <NavItem to="/" icon={FaLaptopCode} label="System" />
          <NavItem to="/processor" icon={FaMicrochip} label="Processor" />
          <NavItem to="/memory" icon={FaMemory} label="Memory" />
          <NavItem to="/network" icon={FaNetworkWired} label="Network" />
          <NavItem to="/storage" icon={FaHdd} label="Storage" />
          <NavItem to="/userenv" icon={FaUserCircle} label="User Env" />
          <NavItem
            to="/displayandbattery"
            icon={FaBatteryHalf}
            label="Display & Battery"
          />
        </nav>

        {/* Smart Scroll Indicator (Visible only when content overflows and is at the top) */}
        <div
          className={`absolute bottom-24 lg:bottom-28 left-1/2 transform -translate-x-1/2 transition-opacity duration-300 pointer-events-none ${showNavScroll ? "opacity-100" : "opacity-0"}`}
        >
          <div className="p-2 bg-white/80 backdrop-blur-md rounded-full shadow-md text-[#eb2a2d] animate-bounce border border-red-100">
            <FaChevronDown size={12} />
          </div>
        </div>

        {/* Footer Status Area */}
        <div className="mt-4 p-3 lg:p-4 bg-linear-to-br from-white/60 to-white/30 rounded-[20px] lg:rounded-3xl border border-white/60 text-center shadow-sm flex flex-col items-center justify-center transition-all">
          <div className="w-2.5 h-2.5 bg-green-500 rounded-full shadow-[0_0_10px_rgba(34,197,94,0.6)] animate-pulse lg:hidden"></div>
          <p className="text-[11px] lg:text-xs font-bold text-gray-500 hidden lg:block uppercase tracking-wider">
            Status: <span className="text-green-600">Active</span>
          </p>
        </div>
      </aside>

      {/* Main Content Render Area */}
      <main className="flex-1 bg-white/60 backdrop-blur-3xl border border-white/80 rounded-4xl shadow-[0_12px_40px_rgba(0,0,0,0.03)] z-10 overflow-hidden relative flex flex-col">
        {/* Dynamic routing outlet area with hidden scrollbars for clean UI */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 lg:p-10 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default MainLayout;
