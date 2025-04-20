"use client";

import FeedingScheduleCalendar from "@/app/components/FeedingScheduleCalendar";
import FeedingTimeForm from "@/app/components/FeedingTimeForm";
import BuzzerDelayToggle from "@/app/components/BuzzerDelayToggle";
import { useState } from "react";

export default function FeedingSchedulePage() {
  const [feedingTimes, setFeedingTimes] = useState<string[]>([]);

  const handleAddFeedingTime = (newTime: string) => {
    setFeedingTimes((prev) => [...prev, newTime]);
  };

  const handleDeleteFeedingTime = (time: string) => {
    setFeedingTimes((prev) => prev.filter((t) => t !== time));
  };
  console.log(feedingTimes);
  return (
    <div className="p-8 space-y-6">
      <h1 className="text-3xl font-bold">Manage Feeding Schedule</h1>

      <FeedingScheduleCalendar feedingTimes={feedingTimes} />

      <FeedingTimeForm onSubmit={handleAddFeedingTime} onDelete={() => {}} />

      <BuzzerDelayToggle />
    </div>
  );
}
