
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
  updateDoc,
  deleteDoc,
} from "firebase/firestore";

import { initialReports, initialEvents } from "../data/dummyData";
import { db } from "../lib/firebase";
import { useAuth } from "./AuthContext";

const CoastWatchContext = createContext(null);

const sampleReportIds = new Set(initialReports.map((report) => report.id));

const validEventIds = new Set(
  initialEvents.map((event) => String(event.id))
);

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

// Migrate old localStorage data into Firestore.
async function migrateSavedDemoData(userId) {
  const migrationKey = `coastwatch-firestore-migrated-${userId}`;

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
          `legacy_${userId}_${report.id}`
        );

        await runTransaction(db, async (transaction) => {
          const existingReport = await transaction.get(reportRef);

          if (existingReport.exists()) return;

          transaction.set(reportRef, {
            id: `CW-${reportRef.id}`,
            title: report.title,
            location: report.location,
            category: report.category,
            severity: report.severity,
            status: report.status,
            date: report.date,
            reporter: report.reporter,
            description: report.description,
            image: report.image,
            userId,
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
          `${eventId}_${userId}`
        );

        await runTransaction(db, async (transaction) => {
          const existingSignup = await transaction.get(signupRef);

          if (existingSignup.exists()) return;

          transaction.set(signupRef, {
            eventId,
            userId,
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
  const { user } = useAuth();

  const userId = user?.uid || "";

  const [reports, setReports] = useState(initialReports);
  const [eventSignups, setEventSignups] = useState([]);
  const [firebaseError, setFirebaseError] = useState("");

  const events = initialEvents;

  // Listen for shared reports and event registrations.
  useEffect(() => {
    if (!db) {
      setFirebaseError(
        "Firebase is not configured. Add the NEXT_PUBLIC_FIREBASE settings and restart the app."
      );
      return;
    }

    if (!userId) return;

    setFirebaseError("");

    const unsubscribeReports = onSnapshot(
      collection(db, "reports"),
      (snapshot) => {
        const remoteReports = snapshot.docs.map((report) =>
          report.data()
        );

        setReports(
          [...initialReports, ...remoteReports].sort((a, b) =>
            b.date.localeCompare(a.date)
          )
        );
      },
      (error) => {
        setFirebaseError(
          `Could not load shared reports: ${error.message}`
        );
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
        setFirebaseError(
          `Could not load event registrations: ${error.message}`
        );
      }
    );

    migrateSavedDemoData(userId).catch((error) => {
      setFirebaseError(
        `Could not move saved demo data to Firestore: ${error.message}`
      );
    });

    return () => {
      unsubscribeReports();
      unsubscribeSignups();
    };
  }, [userId]);

  // Get the current user's event registrations.
  const joinedEvents = useMemo(
    () =>
      eventSignups
        .filter((signup) => signup.userId === userId)
        .map((signup) => Number(signup.eventId)),
    [eventSignups, userId]
  );

  // CREATE REPORT
  const addReport = useCallback(
    async (report) => {
      if (!db || !userId) {
        throw new Error("You must be signed in to submit a report.");
      }

      const reportRef = doc(collection(db, "reports"));

      await setDoc(reportRef, {
        ...report,
        id: `CW-${reportRef.id}`,
        userId,
        status: "Open",
        date: new Date().toISOString().slice(0, 10),
        reporter: "You",
      });
    },
    [userId]
  );

  // UPDATE REPORT
  const updateReport = useCallback(
    async (reportId, updates) => {
      if (!db || !userId) {
        throw new Error("You must be signed in to update a report.");
      }

      const existingReport = reports.find(
        (report) => report.id === reportId
      );

      if (!existingReport) {
        throw new Error("Report not found.");
      }

      if (existingReport.userId !== userId) {
        throw new Error("You can only edit your own reports.");
      }

      const allowedFields = [
        "title",
        "location",
        "category",
        "severity",
        "description",
      ];

      const safeUpdates = {};

      for (const field of allowedFields) {
        if (typeof updates[field] === "string") {
          safeUpdates[field] = updates[field].trim();
        }
      }

      if (Object.keys(safeUpdates).length === 0) {
        throw new Error("No valid changes were provided.");
      }

      const documentId = reportId.replace(/^CW-/, "");
      const reportRef = doc(db, "reports", documentId);

      await updateDoc(reportRef, safeUpdates);
    },
    [reports, userId]
  );

  // DELETE REPORT
  const deleteReport = useCallback(
    async (reportId) => {
      if (!db || !userId) {
        throw new Error("You must be signed in to delete a report.");
      }

      const existingReport = reports.find(
        (report) => report.id === reportId
      );

      if (!existingReport) {
        throw new Error("Report not found.");
      }

      if (existingReport.userId !== userId) {
        throw new Error("You can only delete your own reports.");
      }

      const documentId = reportId.replace(/^CW-/, "");
      const reportRef = doc(db, "reports", documentId);

      await deleteDoc(reportRef);
    },
    [reports, userId]
  );

  // JOIN EVENT
  const joinEvent = useCallback(
    async (id) => {
      if (!db || !userId) {
        throw new Error("Firebase is not ready.");
      }

      const event = events.find((item) => item.id === id);

      if (!event) {
        throw new Error("This event is not available.");
      }

      const eventId = String(id);

      const signupRef = doc(
        db,
        "eventSignups",
        `${eventId}_${userId}`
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
          userId,
          createdAt: serverTimestamp(),
        });
      });
    },
    [eventSignups, events, userId]
  );

  const value = useMemo(
    () => ({
      reports,
      events,
      joinedEvents,
      eventSignups,
      firebaseError,
      addReport,
      updateReport,
      deleteReport,
      joinEvent,
    }),
    [
      reports,
      events,
      joinedEvents,
      eventSignups,
      firebaseError,
      addReport,
      updateReport,
      deleteReport,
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
