import React from "react";
import { Link, NavLink } from "react-router-dom";

export default function Navbar(){
  return (
    <header className="fixed top-0 left-0 right-0 z-[9999] bg-black/60 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-6">
        <div className="h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <img src="/logo.png" alt="JP" className="w-8 h-8 object-contain rounded-md" />
            <div>
              <div className="text-white font-bold text-lg neon-glow">JP JobPortal</div>
              <div className="text-xs text-gray-400">Find your dream job</div>
            </div>
          </Link>

          <nav className="flex items-center gap-4">
            <NavLink to="/" className={({isActive})=>`text-sm px-3 py-1 ${isActive ? "text-white font-semibold" : "text-gray-300 hover:text-white"}`}>Home</NavLink>
            <NavLink to="/jobs" className="text-sm text-gray-300 hover:text-white">Find Jobs</NavLink>
            <NavLink to="/register" className="text-sm px-3 py-1 rounded-md border border-transparent bg-white/5 text-gray-100 hover:bg-white/8">Register</NavLink>
            <NavLink to="/login" className="text-sm px-3 py-1 rounded-md bg-white text-black font-medium">Login</NavLink>
          </nav>
        </div>
      </div>
    </header>
  );
}
