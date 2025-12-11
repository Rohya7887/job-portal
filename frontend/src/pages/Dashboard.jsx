import React from "react";

export default function Dashboard() {
  return (
    <div className="min-h-screen w-full bg-black text-white px-6 py-10">
      
      {/* Header */}
      <h1 className="text-4xl font-bold mb-6 neon-text">Candidate Dashboard</h1>

      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        
        <div className="neon-card">
          <h3 className="text-xl font-semibold">Applied Jobs</h3>
          <p className="text-4xl font-bold mt-2">12</p>
        </div>

        <div className="neon-card">
          <h3 className="text-xl font-semibold">Saved Jobs</h3>
          <p className="text-4xl font-bold mt-2">7</p>
        </div>

        <div className="neon-card">
          <h3 className="text-xl font-semibold">Profile Score</h3>
          <p className="text-4xl font-bold mt-2">82%</p>
        </div>

      </div>

      {/* Recommended Jobs */}
      <h2 className="text-2xl font-semibold mb-4 neon-text">Recommended Jobs</h2>

      <div className="space-y-5">
        {[1, 2, 3].map((job, idx) => (
          <div key={idx} className="neon-card flex flex-col gap-2">
            <h3 className="text-xl font-bold">Software Developer</h3>
            <p className="text-gray-300">Google • Bangalore • Full-time</p>
            <button className="apply-btn">Apply Now</button>
          </div>
        ))}
      </div>

      {/* Logout */}
      <div className="mt-10">
        <button className="logout-btn">Logout</button>
      </div>
    </div>
  );
}
