
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCoastWatch } from "../../context/CoastWatchContext";
import StatCard from "../../components/StatCard";
import ReportCard from "../../components/ReportCard";
import {
  FileWarning,
  Waves,
  Users,
  CheckCircle2,
  ArrowRight,
  Plus,
  RefreshCw,
  Thermometer,
  Compass,
  Clock,
} from "lucide-react";

export default function Dashboard() {
  const { reports, events, joinedEvents } = useCoastWatch();

  const [marine, setMarine] = useState(null);
  const [loadingMarine, setLoadingMarine] = useState(true);
  const [marineError, setMarineError] = useState("");

  const resolved = reports.filter(
    (r) => r.status === "Resolved"
  ).length;

  async function fetchMarineData() {
    try {
      setLoadingMarine(true);
      setMarineError("");

      const response = await fetch("/api/marine");

      if (!response.ok) {
        throw new Error("Could not load marine conditions.");
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Marine data unavailable.");
      }

      setMarine(data);
    } catch (error) {
      setMarineError(error.message);
    } finally {
      setLoadingMarine(false);
    }
  }

  useEffect(() => {
    fetchMarineData();
  }, []);

  return (
    <main className="page-shell">
      <div className="page-heading">
        <div>
          <span className="eyebrow">COMMUNITY OVERVIEW</span>
          <h1>Coastal dashboard</h1>
          <p>
            Here&apos;s what&apos;s happening across your coastal community.
          </p>
        </div>

        <Link className="button button-primary" href="/reports/new">
          <Plus size={17} /> New report
        </Link>
      </div>

      <div className="stats-grid">
        <StatCard
          label="Total reports"
          value={reports.length}
          note="Community-submitted incidents"
          icon={FileWarning}
        />

        <StatCard
          label="Open reports"
          value={reports.filter((r) => r.status !== "Resolved").length}
          note="Awaiting follow-up"
          icon={Waves}
          tone="orange"
        />

        <StatCard
          label="Resolved reports"
          value={resolved}
          note="Marked resolved in this demo"
          icon={CheckCircle2}
          tone="green"
        />

        <StatCard
          label="Volunteer sign-ups"
          value={joinedEvents.length}
          note="Your event registrations"
          icon={Users}
          tone="purple"
        />
      </div>

      {/* LIVE MARINE CONDITIONS */}
      <section className="panel" style={{ marginBottom: "24px" }}>
        <div className="panel-heading">
          <div>
            <span className="eyebrow">LIVE MARINE DATA</span>
            <h2>Mangaluru sea conditions</h2>
            <p>Live information from the Open-Meteo Marine API.</p>
          </div>

          <button
            className="button button-primary"
            onClick={fetchMarineData}
            disabled={loadingMarine}
          >
            <RefreshCw size={16} />
            {loadingMarine ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {loadingMarine && (
          <p>Loading marine conditions...</p>
        )}

        {marineError && (
          <div role="alert">
            <p>{marineError}</p>
            <button
              className="button button-primary"
              onClick={fetchMarineData}
            >
              Try again
            </button>
          </div>
        )}

        {marine && !loadingMarine && (
          <>
            <div className="stats-grid">
              <StatCard
                label="Wave height"
                value={
                  marine.current.waveHeight != null
                    ? `${marine.current.waveHeight} m`
                    : "Unavailable"
                }
                note="Sea surface waves"
                icon={Waves}
              />

              <StatCard
                label="Sea temperature"
                value={
                  marine.current.seaTemperature != null
                    ? `${marine.current.seaTemperature} °C`
                    : "Unavailable"
                }
                note="Surface temperature"
                icon={Thermometer}
                tone="orange"
              />

              <StatCard
                label="Wave direction"
                value={
                  marine.current.waveDirection != null
                    ? `${marine.current.waveDirection}°`
                    : "Unavailable"
                }
                note="Direction of waves"
                icon={Compass}
                tone="purple"
              />

              <StatCard
                label="Wave period"
                value={
                  marine.current.wavePeriod != null
                    ? `${marine.current.wavePeriod} s`
                    : "Unavailable"
                }
                note="Time between waves"
                icon={Clock}
                tone="green"
              />
            </div>

            <div className="demo-note">
              Location: {marine.location} ·
              Last updated: {marine.current.time} ·
              Source: {marine.source}
            </div>
          </>
        )}
      </section>

      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">LATEST ACTIVITY</span>
              <h2>Recent reports</h2>
            </div>

            <Link href="/reports" className="text-link">
              View all <ArrowRight size={15} />
            </Link>
          </div>

          <div className="report-list">
            {reports.slice(0, 3).map((r) => (
              <ReportCard key={r.id} report={r} />
            ))}
          </div>
        </section>

        <aside className="panel side-panel">
          <span className="eyebrow">GET INVOLVED</span>
          <h2>Cleaner shores start together.</h2>
          <p>
            Join a local activity and turn awareness into action.
          </p>

          {events.length > 0 && (
            <div className="mini-event">
              <div className="mini-date">
                <b>29</b>
                <small>NOV</small>
              </div>

              <div>
                <b>{events[0].title}</b>
                <small>{events[0].location}</small>
              </div>
            </div>
          )}

          <Link
            href="/events"
            className="button button-primary full-button"
          >
            Explore cleanup events <ArrowRight size={16} />
          </Link>

          <div className="demo-note">
            Demo data · Sample locations and activity are illustrative.
          </div>
        </aside>
      </div>
    </main>
  );
}
