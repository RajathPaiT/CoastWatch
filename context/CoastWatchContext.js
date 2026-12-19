"use client";
import {
  useCallback,
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { initialReports, initialEvents } from "../data/dummyData";

const CoastWatchContext = createContext(null);

export function CoastWatchProvider({ children }) {
  const [reports, setReports] = useState(initialReports);
  const [events] = useState(initialEvents);
  const [joinedEvents, setJoinedEvents] = useState([]);
  const [ready, setReady] = useState(false);

  // Load saved demo data
  useEffect(() => {
    try {
      const saved = localStorage.getItem("coastwatch-state");

      if (saved) {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed.reports)) {
          const validReports = parsed.reports.filter(
            (report) =>
              report &&
              [
                "id",
                "title",
                "location",
                "category",
                "severity",
                "status",
                "date",
                "reporter",
                "description",
                "image",
              ].every((field) => typeof report[field] === "string")
          );

          if (validReports.length === parsed.reports.length) {
            // Intentional restoration from localStorage.
            
            setReports(validReports);
          }
        }

        if (Array.isArray(parsed.joinedEvents)) {
          const validEventIds = new Set(
            initialEvents.map((event) => event.id)
          );

          setJoinedEvents(
            parsed.joinedEvents.filter((id) => validEventIds.has(id))
          );
        }
      }
    } catch (error) {
      console.error("Could not load saved demo data", error);
    }

    setReady(true);
  }, []);

  // Save data whenever it changes
  useEffect(() => {
    if (ready) {
      try {
        localStorage.setItem(
          "coastwatch-state",
          JSON.stringify({ reports, joinedEvents })
        );
      } catch (error) {
        console.error("Could not save demo data", error);
      }
    }
  }, [reports, joinedEvents, ready]);

  function addReport(report) {
    setReports((current) => {
      const highestNumber = current.reduce((highest, item) => {
        const match = /^CW-(\d+)$/.exec(item.id);

        return match
          ? Math.max(highest, Number(match[1]))
          : highest;
      }, 1042);

      const nextNumber = highestNumber + 1;

      return [
        {
          ...report,
          id: `CW-${nextNumber}`,
          status: "Open",
          date: new Date().toISOString().slice(0, 10),
          reporter: "You",
        },
        ...current,
      ];
    });
  }

  const joinEvent = useCallback((id) => {
    setJoinedEvents((current) => {
      if (current.includes(id)) return current;

      const event = events.find((item) => item.id === id);
      if (!event) return current;

      const registeredCount = current.filter(
        (eventId) => eventId === id
      ).length;
      if (event.volunteers + registeredCount >= event.capacity) {
        return current;
      }

      return [...current, id];
    });
  }, [events]);

  function resetDemo() {
    setReports(initialReports);
    setJoinedEvents([]);

    try {
      localStorage.removeItem("coastwatch-state");
    } catch (error) {
      console.error("Could not reset demo data", error);
    }
  }

  const value = useMemo(
    () => ({
      reports,
      events,
      joinedEvents,
      addReport,
      joinEvent,
      resetDemo,
    }),
    [reports, events, joinedEvents, joinEvent]
  );

  return (
    <CoastWatchContext.Provider value={value}>
      {children}
    </CoastWatchContext.Provider>
  );
}

export function useCoastWatch() {
  const context = useContext(CoastWatchContext);

  if (!context) {
    throw new Error(
      "useCoastWatch must be used inside CoastWatchProvider"
    );
  }

  return context;
}