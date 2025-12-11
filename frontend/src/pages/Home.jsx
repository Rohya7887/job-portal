import React from "react";
import Navbar from "../components/Layout/Navbar";
import Hero from "../components/Home/Hero";
import JobList from "../components/Jobs/JobList"; // your existing
import CompactMenu from "../components/Layout/CompactMenu"; // <-- added import

export default function Home() {
  return (
    <div className="bg-tech min-h-screen">
      <Navbar />
      <main className="pt-20">

        {/* ==== CompactMenu added here WITHOUT changing your code ==== */}
        <CompactMenu />

        <Hero />  {/* (he ghe tyat add kela) */}

        <section className="max-w-7xl mx-auto px-6 py-12 space-y-6">
          <h2 className="text-2xl font-bold neon-glow">Open Positions</h2>
          <JobList />
        </section>

      </main>
    </div>
  );
}
