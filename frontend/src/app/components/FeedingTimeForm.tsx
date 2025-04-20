"use client";

import React, { useState } from "react";

interface FeedingTimeFormProps {
  onSubmit: (time: string) => void;
  feedingTimeToEdit?: string;
  onDelete: () => void;
}

export default function FeedingTimeForm({
  onSubmit,
  feedingTimeToEdit,
  onDelete,
}: FeedingTimeFormProps) {
  const [feedingTime, setFeedingTime] = useState<string>(
    feedingTimeToEdit || ""
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(feedingTime);
    setFeedingTime("");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input
        type="time"
        value={feedingTime}
        onChange={(e) => setFeedingTime(e.target.value)}
        className="px-4 py-2 border rounded-lg"
        required
      />
      <div className="flex gap-2">
        <button
          type="submit"
          className="bg-green-500 text-white px-4 py-2 rounded-lg"
        >
          {feedingTimeToEdit ? "Save" : "Add"} Feeding Time
        </button>
        {feedingTimeToEdit && (
          <button
            type="button"
            onClick={onDelete}
            className="bg-red-500 text-white px-4 py-2 rounded-lg"
          >
            Delete
          </button>
        )}
      </div>
    </form>
  );
}
