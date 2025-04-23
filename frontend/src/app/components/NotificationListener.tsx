"use client";
import { useEffect, useState } from "react";
import { useWebSocket } from "../hooks/useWebSocket";

export default function NotificationListener({ token }: { token: string }) {
  const [notifications, setNotifications] = useState<string[]>([]);

  const handleMessage = (data: any) => {
    const message = data.message || JSON.stringify(data); // fallback
    setNotifications((prev) => [message, ...prev]);
  };

  useWebSocket(token, handleMessage);

  return (
    <div className="p-4">
      <h2 className="text-lg font-semibold">Notifications</h2>
      <ul className="list-disc ml-5 space-y-1">
        {notifications.map((note, idx) => (
          <li key={idx}>{note}</li>
        ))}
      </ul>
    </div>
  );
}
