"use client";

import { useState } from "react";
import { CalendarDays, ListChecks } from "lucide-react";
import type { Id } from "@/convex/_generated/dataModel";

import { AgendaCalendar } from "./calendar";
import { EventItem } from "./event-item";
import { AddEventForm } from "./add-event-form";

type Event = {
  _id: Id<"agendaEvents">;
  title: string;
  description?: string | null;
  date: string;
  time?: string | null;
  type: string;
  courseTitle?: string | null;
  completed: boolean;
};

const TYPE_ORDER = { exam: 0, assignment: 1, study: 2, reminder: 3, other: 4 };

type Props = { events: Event[] };

export const AgendaPageClient = ({ events }: Props) => {
  const today = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const todayISO = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;

  const [selectedDate, setSelectedDate] = useState(todayISO);
  const [showCompleted, setShowCompleted] = useState(false);

  const upcoming = events
    .filter((e) => e.date >= todayISO && !e.completed)
    .sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return (TYPE_ORDER[a.type as keyof typeof TYPE_ORDER] ?? 9) - (TYPE_ORDER[b.type as keyof typeof TYPE_ORDER] ?? 9);
    });

  const eventsForDay = events
    .filter((e) => e.date === selectedDate && (showCompleted || !e.completed))
    .sort((a, b) => (a.time ?? "").localeCompare(b.time ?? ""));

  const upcomingCount = upcoming.length;

  // Build a simplified events list for the calendar (only needs date and completed)
  const calendarEvents = events.map((e) => ({
    id: e._id as unknown as number,
    date: e.date,
    completed: e.completed,
  }));

  return (
    <div className="flex flex-col lg:flex-row gap-6 p-6 max-w-5xl mx-auto">
      {/* Left — calendar + add form */}
      <div className="flex flex-col gap-4 w-full lg:w-80 shrink-0">
        <AgendaCalendar
          events={calendarEvents}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
        />
        <AddEventForm selectedDate={selectedDate} />
      </div>

      {/* Right — events */}
      <div className="flex-1 flex flex-col gap-6">
        {/* Events for selected day */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-extrabold text-lg text-slate-700 flex items-center gap-2">
              <CalendarDays className="size-5 text-indigo-500" />
              {selectedDate === todayISO
                ? "Aujourd'hui"
                : new Date(selectedDate + "T12:00:00").toLocaleDateString("fr-FR", {
                    weekday: "long", day: "numeric", month: "long",
                  })}
            </h2>
            <button
              onClick={() => setShowCompleted((v) => !v)}
              className="text-xs text-slate-400 hover:text-slate-600 underline"
            >
              {showCompleted ? "Masquer complétés" : "Voir complétés"}
            </button>
          </div>

          {eventsForDay.length === 0 ? (
            <div className="text-center py-10 text-slate-400">
              <CalendarDays className="size-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">Aucun événement ce jour</p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {eventsForDay.map((e) => (
                <EventItem
                  key={e._id}
                  id={e._id}
                  title={e.title}
                  description={e.description}
                  date={e.date}
                  time={e.time}
                  type={e.type}
                  courseTitle={e.courseTitle}
                  completed={e.completed}
                />
              ))}
            </div>
          )}
        </div>

        {/* Upcoming events */}
        {upcomingCount > 0 && (
          <div>
            <h2 className="font-extrabold text-lg text-slate-700 flex items-center gap-2 mb-3">
              <ListChecks className="size-5 text-orange-500" />
              À venir
              <span className="text-sm font-bold bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full">
                {upcomingCount}
              </span>
            </h2>
            <div className="flex flex-col gap-2">
              {upcoming.slice(0, 10).map((e) => (
                <EventItem
                  key={e._id}
                  id={e._id}
                  title={e.title}
                  description={e.description}
                  date={e.date}
                  time={e.time}
                  type={e.type}
                  courseTitle={e.courseTitle}
                  completed={e.completed}
                />
              ))}
              {upcomingCount > 10 && (
                <p className="text-center text-xs text-slate-400 mt-1">
                  + {upcomingCount - 10} autres événements…
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
