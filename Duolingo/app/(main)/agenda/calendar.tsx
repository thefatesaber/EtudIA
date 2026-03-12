"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const TYPE_COLORS: Record<string, string> = {
  exam:       "bg-red-500",
  assignment: "bg-orange-500",
  study:      "bg-blue-500",
  reminder:   "bg-purple-500",
  other:      "bg-gray-400",
};

type Event = {
  id: number;
  date: string;
  type: string;
};

type Props = {
  events: Event[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
};

const DAYS_FR = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const MONTHS_FR = ["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"];

export const AgendaCalendar = ({ events, selectedDate, onSelectDate }: Props) => {
  const today = new Date();
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  // First day of month (0=Sun, adjust to Mon-first)
  const firstDay = new Date(year, month, 1).getDay();
  const startOffset = (firstDay === 0 ? 6 : firstDay - 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Build grid cells
  const cells: (number | null)[] = [
    ...Array(startOffset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  // Pad to complete last row
  while (cells.length % 7 !== 0) cells.push(null);

  const pad = (n: number) => String(n).padStart(2, "0");
  const toISO = (day: number) => `${year}-${pad(month + 1)}-${pad(day)}`;

  const eventsByDate = events.reduce<Record<string, string[]>>((acc, e) => {
    if (!acc[e.date]) acc[e.date] = [];
    acc[e.date]!.push(e.type);
    return acc;
  }, {});

  const todayISO = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;

  return (
    <div className="bg-white border-2 border-slate-100 rounded-2xl p-4 select-none">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setViewDate(new Date(year, month - 1, 1))}
          className="size-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 transition"
        >
          <ChevronLeft className="size-4" />
        </button>
        <h2 className="font-extrabold text-slate-700 capitalize">
          {MONTHS_FR[month]} {year}
        </h2>
        <button
          onClick={() => setViewDate(new Date(year, month + 1, 1))}
          className="size-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 transition"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 mb-2">
        {DAYS_FR.map((d) => (
          <div key={d} className="text-center text-xs font-bold text-slate-400 py-1">{d}</div>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-7 gap-y-1">
        {cells.map((day, i) => {
          if (day === null) return <div key={`empty-${i}`} />;

          const iso = toISO(day);
          const isToday = iso === todayISO;
          const isSelected = iso === selectedDate;
          const types = eventsByDate[iso] ?? [];

          return (
            <button
              key={iso}
              onClick={() => onSelectDate(iso)}
              className={`
                flex flex-col items-center justify-center rounded-xl py-1.5 gap-0.5 transition
                ${isSelected ? "bg-indigo-500 text-white" : isToday ? "bg-indigo-50 text-indigo-600 font-bold" : "hover:bg-slate-50 text-slate-700"}
              `}
            >
              <span className="text-sm font-semibold leading-none">{day}</span>
              {/* Event dots */}
              <div className="flex gap-0.5 h-2 items-center">
                {types.slice(0, 3).map((t, idx) => (
                  <span
                    key={idx}
                    className={`size-1.5 rounded-full ${isSelected ? "bg-white/80" : TYPE_COLORS[t] ?? "bg-gray-400"}`}
                  />
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
