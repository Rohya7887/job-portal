import React from "react";
import { NavLink } from "react-router-dom";

export default function CompactMenu() {
  return (
    <div className="fixed top-20 right-6 z-[9999]">
      <div className="flex items-center gap-1 bg-black/50 backdrop-blur-sm border border-white/10 p-1 rounded-full shadow-lg">

        {/* Home */}
        <NavLink
          to="/"
          className={({ isActive }) =>
            `flex items-center gap-1 px-2 py-0.5 rounded-full text-[0.6rem] transition ${
              isActive ? "bg-white/10 text-white font-semibold" : "text-gray-200 hover:bg-white/5"
            }`
          }
        >
          <svg style={{ width: "8px", height: "8px" }} viewBox="0 0 24 24" fill="none">
            <path d="M3 10.5L12 4l9 6.5" stroke="currentColor" strokeWidth="0.5" strokeLinecap="round"/>
            <path d="M9 21V11h6v10" stroke="currentColor" strokeWidth="0.5" strokeLinecap="round"/>
          </svg>
          Home
        </NavLink>

        {/* Find Jobs */}
        <NavLink
          to="/jobs"
          className={({ isActive }) =>
            `flex items-center gap-1 px-2 py-0.5 rounded-full text-[0.6rem] transition ${
              isActive ? "bg-white/10 text-white font-semibold" : "text-gray-200 hover:bg-white/5"
            }`
          }
        >
          <svg style={{ width: "8px", height: "8px" }} viewBox="0 0 24 24" fill="none">
            <path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="0.5" strokeLinecap="round"/>
            <path d="M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16z" stroke="currentColor" strokeWidth="0.5"/>
          </svg>
          Find Jobs
        </NavLink>

        {/* Register */}
        <NavLink
          to="/register"
          className={({ isActive }) =>
            `flex items-center gap-1 px-2 py-0.5 rounded-full text-[0.6rem] transition ${
              isActive ? "bg-white/10 text-white font-semibold" : "text-gray-200 hover:bg-white/5"
            }`
          }
        >
          <svg style={{ width: "8px", height: "8px" }} viewBox="0 0 24 24" fill="none">
            <path d="M12 5v14" stroke="currentColor" strokeWidth="0.5"/>
            <path d="M5 12h14" stroke="currentColor" strokeWidth="0.5"/>
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="0.5"/>
          </svg>
          Register
        </NavLink>

        {/* Login */}
        <NavLink
          to="/login"
          className={({ isActive }) =>
            `flex items-center gap-1 px-2 py-0.5 rounded-full text-[0.6rem] transition ${
              isActive ? "bg-white text-black font-semibold" : "bg-white/90 text-black hover:scale-[1.02]"
            }`
          }
        >
          <svg style={{ width: "8px", height: "8px" }} viewBox="0 0 24 24" fill="none">
            <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" stroke="currentColor" strokeWidth="0.5"/>
            <path d="M10 17l5-5-5-5" stroke="currentColor" strokeWidth="0.5"/>
            <path d="M15 12H3" stroke="currentColor" strokeWidth="0.5"/>
          </svg>
          Login
        </NavLink>

      </div>
    </div>
  );
}
