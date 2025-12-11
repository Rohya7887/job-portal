// src/components/Jobs/ApplyForm.jsx
import React, { useState } from "react";
import api from "../../api/axios";

export default function ApplyForm({ job, onClose, onApplied }) {
  const [form, setForm] = useState({ name: "", email: "", resumeLink: "" });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      await api.post(`/api/jobs/${job._id || job.id}/apply`, form);
      setMsg("Applied successfully");
      if (onApplied) onApplied();
      setTimeout(() => onClose(), 1000);
    } catch (err) {
      setMsg(err?.response?.data?.message || "Apply failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: "fixed", top: 60, right: 20, background: "#fff", padding: 12, border: "1px solid #ccc" }}>
      <h4>Apply: {job.title}</h4>
      <form onSubmit={submit}>
        <div>
          <label>Name</label>
          <input name="name" value={form.name} onChange={onChange} required />
        </div>
        <div>
          <label>Email</label>
          <input name="email" value={form.email} onChange={onChange} required type="email" />
        </div>
        <div>
          <label>Resume Link</label>
          <input name="resumeLink" value={form.resumeLink} onChange={onChange} />
        </div>
        {msg && <p>{msg}</p>}
        <div style={{ marginTop: 8 }}>
          <button type="submit" disabled={loading}>{loading ? "Applying..." : "Apply"}</button>
          <button type="button" onClick={onClose} style={{ marginLeft: 8 }}>Close</button>
        </div>
      </form>
    </div>
  );
}
