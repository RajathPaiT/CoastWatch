
"use client";
import Image from "next/image";
import { MapPin, CalendarDays, Clock, Users } from "lucide-react";
import { useState } from "react";
import { useCoastWatch } from "../context/CoastWatchContext";

export default function EventCard({ event }) {
  const { joinedEvents, eventSignups, joinEvent } = useCoastWatch();
  const [error, setError] = useState("");

  const joined = joinedEvents.includes(event.id);
  const registeredCount = eventSignups.filter(
    (signup) => signup.eventId === String(event.id)
  ).length;
  const isFull = event.volunteers + registeredCount >= event.capacity;

  async function handleJoin() {
    setError("");

    try {
      await joinEvent(event.id);
    } catch (joinError) {
      setError(`Could not join this event: ${joinError.message}`);
    }
  }

  return (
    <article className="event-card">
      <Image
        src={event.image}
        alt="Coastal volunteer activity"
        width={640}
        height={360}
        unoptimized
      />

      <div className="event-body">
        <span className="eyebrow">{event.category}</span>

        <h3>{event.title}</h3>

        <p>{event.description}</p>

        <div className="event-meta">
          <span>
            <MapPin size={15} />
            {event.location}
          </span>

          <span>
            <CalendarDays size={15} />
            {new Date(event.date).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </span>

          <span>
            <Clock size={15} />
            {event.time}
          </span>

          <span>
            <Users size={15} />
            {event.volunteers + registeredCount} / {event.capacity} volunteers
          </span>
        </div>

        <button
          className={
            joined
              ? "button button-joined"
              : isFull
                ? "button button-outline"
                : "button button-primary"
          }
          onClick={handleJoin}
          disabled={joined || isFull}
          aria-label={
            joined
              ? "Already registered"
              : isFull
                ? "Event is full"
                : "Join this cleanup"
          }
        >
          {joined
            ? "✓ You're registered"
            : isFull
              ? "Event is full"
              : "Join this cleanup"}
        </button>
        {error && <p className="form-error" role="alert">{error}</p>}
      </div>
    </article>
  );
}
