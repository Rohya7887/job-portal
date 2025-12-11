// src/components/Jobs/JobList.jsx (simplified)
import React, { useEffect, useState } from "react";
import JobCard from "./JobCard";

export default function JobList() {
  const [jobs, setJobs] = useState([]);
  const BASE = "http://localhost:5000";

  const fetchJobs = async () => {
    const res = await fetch(`${BASE}/api/jobs`);
    const data = await res.json();
    setJobs(data);
  };

  useEffect(() => { fetchJobs(); }, []);

  const handleApplied = (jobId, resp) => {
    // optional: show toast, or mark job as applied in UI
    // here we just log and refresh jobs
    console.log("Applied", jobId, resp);
    fetchJobs();
  };

  return (
    <div className="space-y-4">
      {jobs.map((job) => <JobCard key={job.id} job={job} onApplied={handleApplied} />)}
    </div>
  );
}
