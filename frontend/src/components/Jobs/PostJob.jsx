// src/components/Jobs/PostJob.jsx
import React, { useState } from "react";
import api from "../../api/axios";

export default function PostJob() {
  const [form, setForm] = useState({ title: "", company: "", location: "", description: "", type: "" });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      await api.post("/api/jobs", form);
      setMsg("Job posted successfully");
      setForm({ title: "", company: "", location: "", description: "", type: "" });
    } catch (err) {
      setMsg(err?.response?.data?.message || "Failed to post job");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow">
      <h3 className="font-semibold mb-3">Post a Job</h3>
      {msg && <div className="mb-2 text-sm text-indigo-700">{msg}</div>}
      <form onSubmit={onSubmit} className="space-y-3">
        <input name="title" value={form.title} onChange={onChange} placeholder="Job title" required className="w-full border rounded-md px-3 py-2" />
        <input name="company" value={form.company} onChange={onChange} placeholder="Company" required className="w-full border rounded-md px-3 py-2" />
        <input name="location" value={form.location} onChange={onChange} placeholder="Location" className="w-full border rounded-md px-3 py-2" />
        <input name="type" value={form.type} onChange={onChange} placeholder="Type (e.g., Full-time)" className="w-full border rounded-md px-3 py-2" />
        <textarea name="description" value={form.description} onChange={onChange} placeholder="Description" className="w-full border rounded-md px-3 py-2" rows="4" />
        <button type="submit" disabled={loading} className="bg-indigo-600 text-white px-4 py-2 rounded-md">{loading ? "Posting..." : "Post Job"}</button>
      </form>
    </div>
  );
}
