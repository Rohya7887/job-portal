import React from "react";

export default function Hero(){
  return (
    <section className="relative bg-tech">
      {/* background */}
      <div
        className="w-full h-[60vh] md:h-[72vh] bg-center bg-cover"
        style={{ backgroundImage: "linear-gradient(180deg, rgba(1,1,2,0.45), rgba(1,1,2,0.6)), url('/hero.jpg')" }}
        aria-hidden="true"
      />

      {/* centered card */}
      <div className="max-w-7xl mx-auto px-6 -mt-36 md:-mt-48 relative z-20">
        <div className="card-tech p-8 md:p-12 flex flex-col md:flex-row items-center gap-6">
          {/* left */}
          <div className="md:w-2/3">
            <h1 className="text-3xl md:text-5xl font-extrabold neon-glow leading-tight">
              Find the most <span className="text-[color:var(--neon)]">exciting</span> startup jobs
            </h1>
            <p className="mt-4 text-gray-300 max-w-xl">
              Browse thousands of jobs from top companies. Apply in one click and get your dream role.
            </p>

            <form className="mt-6 flex flex-col sm:flex-row gap-3 items-center">
              <input type="text" placeholder="Job title or keyword"
                className="flex-1 px-4 py-3 rounded-md bg-black/40 border border-transparent text-white focus:outline-none focus:ring-2 focus:ring-[color:var(--neon)]" />
              <input type="text" placeholder="Location"
                className="w-full sm:w-40 px-4 py-3 rounded-md bg-black/40 border border-transparent text-white focus:outline-none focus:ring-2 focus:ring-[color:var(--neon)]" />
              <button type="submit" className="btn-neon px-6 py-3 rounded-md">Find Job</button>
            </form>

            <div className="mt-3 text-sm text-gray-400">Popular: React, Java, Node</div>
          </div>

          {/* right image */}
          <div className="md:w-1/3 flex justify-center">
            <div className="w-full max-w-xs rounded-lg overflow-hidden">
              <img src="/hero.jpg" alt="hero" className="w-full h-56 object-cover rounded-lg" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
