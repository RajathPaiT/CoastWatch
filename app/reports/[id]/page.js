"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCoastWatch } from "../../../context/CoastWatchContext";
import { useAuth } from "../../../context/AuthContext";
import StatusBadge from "../../../components/StatusBadge";

const categories = [
  "Plastic waste",
  "Fishing waste",
  "Dumping",
  "Oil or chemical spill",
  "Construction debris",
  "Other",
];

export default function ReportDetail() {
  const { id } = useParams();
  const router = useRouter();

  const { reports, updateReport, deleteReport } = useCoastWatch();
  const { user } = useAuth();

  const report = reports.find((r) => r.id === id);

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    title: report?.title || "",
    location: report?.location || "",
    category: report?.category || "Other",
    severity: report?.severity || "Low",
    description: report?.description || "",
  });

  const isOwner = !!user && report?.userId === user.uid;

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleUpdate(event) {
    event.preventDefault();
    setError("");
    setSaving(true);

    try {
      await updateReport(report.id, form);
      setIsEditing(false);
    } catch (err) {
      setError(err.message || "Could not update the report.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      "Are you sure you want to delete this report?"
    );

    if (!confirmed) return;

    setError("");
    setSaving(true);

    try {
      await deleteReport(report.id);
      router.push("/reports");
    } catch (err) {
      setError(err.message || "Could not delete the report.");
      setSaving(false);
    }
  }

  if (!report) {
    return (
      <main className="page-shell">
        <h1>Report not found</h1>
        <Link href="/reports" className="text-link">
          Back to reports
        </Link>
      </main>
    );
  }

  return (
    <main className="page-shell narrow-shell">
      <Link href="/reports" className="back-link">
        ← Back to reports
      </Link>

      <Image
        className="detail-image"
        src={report.image}
        alt="Coastal report"
        width={900}
        height={500}
        unoptimized
      />

      <div className="detail-panel">
        <div className="card-topline">
          <span className="eyebrow">
            {report.id} · {report.category}
          </span>
          <StatusBadge>{report.status}</StatusBadge>
        </div>

        {isEditing ? (
          <form onSubmit={handleUpdate}>
            <h2>Edit report</h2>

            <label>
              Title
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                required
                maxLength={120}
              />
            </label>

            <label>
              Location
              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                required
                maxLength={160}
              />
            </label>

            <label>
              Category
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Severity
              <select
                name="severity"
                value={form.severity}
                onChange={handleChange}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </label>

            <label>
              Description
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                required
                maxLength={2000}
                rows={5}
              />
            </label>

            {error && <p role="alert">{error}</p>}

            <button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save changes"}
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => {
                setForm({
                  title: report.title,
                  location: report.location,
                  category: report.category,
                  severity: report.severity,
                  description: report.description,
                });
                setError("");
                setIsEditing(false);
              }}
            >
              Cancel
            </button>
          </form>
        ) : (
          <>
            <h1>{report.title}</h1>
            <p className="muted">⌖ {report.location}</p>

            <div className="detail-facts">
              <span>
                <b>Reported by</b>
                {report.reporter}
              </span>

              <span>
                <b>Date</b>
                {new Date(`${report.date}T00:00:00`).toLocaleDateString(
                  "en-IN",
                  {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  }
                )}
              </span>

              <span>
                <b>Severity</b>
                {report.severity}
              </span>
            </div>

            <h3>What was observed</h3>
            <p>{report.description}</p>

            {isOwner && (
              <div className="report-actions">
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  disabled={saving}
                >
                  Edit report
                </button>

                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={saving}
                >
                  Delete report
                </button>
              </div>
            )}

            {error && <p role="alert">{error}</p>}

            <div className="demo-note">
              Reports in this prototype are community-submitted and have not
              been verified by an authority.
            </div>
          </>
        )}
      </div>
    </main>
  );
}