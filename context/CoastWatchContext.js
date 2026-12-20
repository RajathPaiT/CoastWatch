"use client";
import {
  useCallback,
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  collection,
  doc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { initialReports, initialEvents } from "../data/dummyData";
import { db } from "../lib/firebase";

const CoastWatchContext = createContext(null);
const sampleReportIds = new Set(initialReports.map((report) => report.id));
const validEventIds = new Set(initialEvents.map((event) => String(event.id)));

function getVisitorId() {
  let visitorId = localStorage.getItem("coastwatch-visitor-id");

  if (!visitorId) {
    visitorId = crypto.randomUUID();
    localStorage.setItem("coastwatch-visitor-id", visitorId);
  }

  return visitorId;
}

function isValidSavedReport(report) {
  return (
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
}

async function migrateSavedDemoData(visitorId) {
  const migrationKey = "coastwatch-firestore-migrated";
  if (localStorage.getItem(migrationKey) === "true") return;

  const saved = localStorage.getItem("coastwatch-state");
  if (saved) {
    const parsed = JSON.parse(saved);

    if (Array.isArray(parsed.reports)) {
      const oldReports = parsed.reports.filter(
        (report) =>
          isValidSavedReport(report) &&
          /^CW-\d+$/.test(report.id) &&
          !sampleReportIds.has(report.id)
      );

      for (const report of oldReports) {
        const reportRef = doc(
          db,
          "reports",
          `legacy_${visitorId}_${report.id}`
        );

        await runTransaction(db, async (transaction) => {
          const existingReport = await transaction.get(reportRef);
          if (existingReport.exists()) return;

          transaction.set(reportRef, {
            ...report,
            id: `CW-${reportRef.id}`,
          });
        });
      }
    }

    if (Array.isArray(parsed.joinedEvents)) {
      const oldEventIds = parsed.joinedEvents
        .map(String)
        .filter((id) => validEventIds.has(id));

      for (const eventId of oldEventIds) {
        const signupRef = doc(
          db,
          "eventSignups",
          `${eventId}_${visitorId}`
        );

        await runTransaction(db, async (transaction) => {
          const existingSignup = await transaction.get(signupRef);
          if (existingSignup.exists()) return;

          transaction.set(signupRef, {
            eventId,
            visitorId,
            createdAt: serverTimestamp(),
          });
        });
      }
    }

    localStorage.removeItem("coastwatch-state");
  }

  localStorage.setItem(migrationKey, "true");
}

export function CoastWatchProvider({ children }) {
  const [reports, setReports] = useState(initialReports);
  const [eventSignups, setEventSignups] = useState([]);
  const [visitorId, setVisitorId] = useState("");
  const [firebaseError, setFirebaseError] = useState("");
  const events = initialEvents;

  useEffect(() => {
    if (!db) {
      setFirebaseError(
        "Firebase is not configured. Add the NEXT_PUBLIC_FIREBASE settings and restart the app."
      );
      return;
    }

    let currentVisitorId;
    try {
      currentVisitorId = getVisitorId();
      setVisitorId(currentVisitorId);
    } catch (error) {
      setFirebaseError(`Could not initialize Firebase in this browser: ${error.message}`);
      return;
    }

    const unsubscribeReports = onSnapshot(
      collection(db, "reports"),
      (snapshot) => {
        const remoteReports = snapshot.docs.map((report) => report.data());
        setReports(
          [...initialReports, ...remoteReports].sort((a, b) =>
            b.date.localeCompare(a.date)
          )
        );
      },
      (error) => {
        setFirebaseError(`Could not load shared reports: ${error.message}`);
      }
    );

    const unsubscribeSignups = onSnapshot(
      collection(db, "eventSignups"),
      (snapshot) => {
        setEventSignups(
          snapshot.docs.map((signup) => signup.data())
        );
      },
      (error) => {
        setFirebaseError(`Could not load event registrations: ${error.message}`);
      }
    );

    migrateSavedDemoData(currentVisitorId).catch((error) => {
      setFirebaseError(`Could not move saved demo data to Firestore: ${error.message}`);
    });

    return () => {
      unsubscribeReports();
      unsubscribeSignups();
    };
  }, []);

  const joinedEvents = useMemo(
    () =>
      eventSignups
        .filter((signup) => signup.visitorId === visitorId)
        .map((signup) => Number(signup.eventId)),
    [eventSignups, visitorId]
  );

  const addReport = useCallback(async (report) => {
    if (!db) throw new Error("Firebase is not configured.");

    const reportRef = doc(collection(db, "reports"));
    await setDoc(reportRef, {
      ...report,
      id: `CW-${reportRef.id}`,
      status: "Open",
      date: new Date().toISOString().slice(0, 10),
      reporter: "You",
    });
  }, []);

  const joinEvent = useCallback(async (id) => {
    if (!db || !visitorId) throw new Error("Firebase is not ready.");

    const event = events.find((item) => item.id === id);
    if (!event) throw new Error("This event is not available.");

    const eventId = String(id);
    const signupRef = doc(
      db,
      "eventSignups",
      `${eventId}_${visitorId}`
    );

    await runTransaction(db, async (transaction) => {
      const existingSignup = await transaction.get(signupRef);
      if (existingSignup.exists()) return;

      const registeredCount = eventSignups.filter(
        (signup) => signup.eventId === eventId
      ).length;
      if (event.volunteers + registeredCount >= event.capacity) {
        throw new Error("This event is full.");
      }

      transaction.set(signupRef, {
        eventId,
        visitorId,
        createdAt: serverTimestamp(),
      });
    });
  }, [eventSignups, events, visitorId]);

  const value = useMemo(
    () => ({
      reports,
      events,
      joinedEvents,
      eventSignups,
      firebaseError,
      addReport,
      joinEvent,
    }),
    [
      reports,
      events,
      joinedEvents,
      eventSignups,
      firebaseError,
      addReport,
      joinEvent,
    ]
  );

  return (
    <CoastWatchContext.Provider value={value}>
      {firebaseError && (
        <p className="firebase-notice" role="alert">
          {firebaseError}
        </p>
      )}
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