"use client";

import React, { useState } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";

export default function FeedingScheduleCalendar({
  feedingTimes,
}: {
  feedingTimes: string[];
}) {
  const [date, setDate] = useState<Date>(new Date());

  const onChange = (value: any) => {
    setDate(value);
  };

  console.log(date);

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Feeding Schedule</h2>
      <Calendar
        onChange={(value) => onChange(value)}
        value={date}
        tileClassName={({ date, view }) => {
          // Highlight days with feeding times
          if (feedingTimes.includes(date.toDateString())) {
            return "bg-blue-500 text-white";
          }
        }}
      />
    </div>
  );
}
