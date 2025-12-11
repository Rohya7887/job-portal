// src/components/Jobs/JobCard.jsx
import React, { useState } from "react";

export default function JobCard({ job, onApplied }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", resumeLink: "" });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);

  const BASE = "http://localhost:5000"; // change if your backend port differs

  const handleChange = (e) => setForm((s) => ({ ...s, [e.target.name]: e.target.value }));

  const submitApplication = async (e) => {
    e.preventDefault();
    setMsg(null);
    if (!form.name || !form.email) {
      setMsg({ type: "error", text: "Name and email required" });
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${BASE}/api/jobs/${job.id}/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      setLoading(false);

      if (!res.ok) {
        setMsg({ type: "error", text: data?.msg || data?.message || "Apply failed" });
        return;
      }

      setMsg({ type: "success", text: data?.msg || "Applied successfully" });
      setShowForm(false);
      setForm({ name: "", email: "", resumeLink: "" });

      // optional callback to parent list to refresh
      if (typeof onApplied === "function") onApplied(job.id, data);
    } catch (err) {
      setLoading(false);
      setMsg({ type: "error", text: err.message || "Network error" });
    }
  };

  return (
    <div className="card-tech p-4 flex flex-col md:flex-row md:justify-between gap-4">
      <div className="flex-1">
        <h3 className="text-lg font-semibold text-white">{job.title}</h3>
        <p className="text-sm text-gray-300">{job.company} • {job.location}</p>
        <p className="text-sm text-gray-400 mt-2">{job.description}</p>
      </div>

      <div className="flex flex-col items-end gap-2">
        <span className="px-3 py-1 rounded-full text-sm bg-white/5 text-gray-200">{job.type}</span>

        {!showForm ? (
          <button
            onClick={() => setShowForm(true)}
            className="btn-neon px-4 py-2 rounded-md"
            aria-label={`Apply ${job.title}`}
          >
            Apply
          </button>
        ) : (
          <div className="mt-3 w-full md:w-80 p-3 rounded-md bg-black/20">
            <form onSubmit={submitApplication} className="space-y-2">
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Your name"
                className="w-full px-3 py-2 rounded bg-black/40 text-white"
                required
              />
              <input
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Your email"
                type="email"
                className="w-full px-3 py-2 rounded bg-black/40 text-white"
                required
              />
              <input
                name="resumeLink"
                value={form.resumeLink}
                onChange={handleChange}
                placeholder="Resume link (optional)"
                className="w-full px-3 py-2 rounded bg-black/40 text-white"
              />

              <div className="flex items-center justify-between gap-2">
                <button type="submit" disabled={loading} className="btn-neon px-3 py-1 rounded">
                  {loading ? "Applying..." : "Submit"}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="text-sm text-gray-300 px-2">
                  Cancel
                </button>
              </div>

              {msg && (
                <div className={`text-sm mt-2 ${msg.type === "success" ? "text-green-400" : "text-red-400"}`}>
                  {msg.text}
                </div>
              )}
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
