
"use client";
import Image from "next/image";
import { MapPin, CalendarDays, Clock, Users } from "lucide-react";
import { useCoastWatch } from "../context/CoastWatchContext";

export default function EventCard({ event }) {
  const { joinedEvents, joinEvent } = useCoastWatch();

  const joined = joinedEvents.includes(event.id);
  const registeredCount = joinedEvents.filter((id) => id === event.id).length;
  const isFull = event.volunteers + registeredCount >= event.capacity;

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
          onClick={() => joinEvent(event.id)}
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
      </div>
    </article>
  );
}
