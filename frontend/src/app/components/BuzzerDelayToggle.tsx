"use client";

import { useState } from "react";

export default function BuzzerDelayToggle() {
  const [isDelayed, setIsDelayed] = useState(false);

  const toggleDelay = () => {
    setIsDelayed(!isDelayed);
  };

  return (
    <div className="flex items-center space-x-2">
      <label className="text-lg">Buzzer Delay</label>
      <button
        onClick={toggleDelay}
        className={`px-4 py-2 rounded-lg ${
          isDelayed ? "bg-green-500" : "bg-red-500"
        } text-white`}
      >
        {isDelayed ? "Enabled" : "Disabled"}
      </button>
    </div>
  );
}
