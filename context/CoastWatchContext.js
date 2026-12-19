"use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { initialReports, initialEvents } from "../data/dummyData";
const CoastWatchContext = createContext(null);
export function CoastWatchProvider({ children }) {
const [reports, setReports] = useState(initialReports);
const [events, setEvents] = useState(initialEvents);
const [joinedEvents, setJoinedEvents] = useState([]);
const [ready, setReady] = useState(false);
useEffect(() => {
try {
const saved = localStorage.getItem("coastwatch-state");
if (saved) {
const parsed = JSON.parse(saved);
if (Array.isArray(parsed.reports)) {
const validReports = parsed.reports.filter(report =>
report && ["id", "title", "location", "category", "severity", "status", "date", "reporter", "description", "image"]
.every(field => typeof report[field] === "string")
);
if (validReports.length === parsed.reports.length) setReports(validReports);
}
if (Array.isArray(parsed.joinedEvents)) {
const validEventIds = new Set(initialEvents.map(event => event.id));
setJoinedEvents(parsed.joinedEvents.filter(id => validEventIds.has(id)));
}
}
} catch (e) { console.error("Could not load saved demo data", e); }
setReady(true);
}, []);
useEffect(() => {
if (ready) {
try {
localStorage.setItem("coastwatch-state", JSON.stringify({ reports, joinedEvents }));
} catch (e) { console.error("Could not save demo data", e); }
}
}, [reports, joinedEvents, ready]);
function addReport(report) {
setReports(current => {
const nextNumber = current.reduce((highest, item) => {
const match = /^CW-(\d+)$/.exec(item.id);
return match ? Math.max(highest, Number(match[1])) : highest;
}, initialReports.length ? Math.max(...initialReports.map(item => Number(item.id.replace("CW-", "")))) : 1042) + 1;
return [{ ...report, id: `CW-${nextNumber}`, status: "Open", date: new Date().toISOString().slice(0, 10), reporter: "You" }, ...current];
});
}
function joinEvent(id) { setJoinedEvents(current => current.includes(id) ? current : [...current, id]);
}
function resetDemo() { setReports(initialReports);
setJoinedEvents([]);
try { localStorage.removeItem("coastwatch-state"); } catch (e) { console.error("Could not reset demo data", e); }
}
const value = useMemo(() => ({ reports, events, joinedEvents, addReport, joinEvent, resetDemo }), [reports, events, joinedEvents]);
return <CoastWatchContext.Provider value={value}>{children}</CoastWatchContext.Provider>;
}
export function useCoastWatch() {
const context = useContext(CoastWatchContext);
if (!context) throw new Error("useCoastWatch must be used inside CoastWatchProvider");
return context;
}
