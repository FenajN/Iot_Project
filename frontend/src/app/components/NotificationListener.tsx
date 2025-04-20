"use client";
import { useEffect, useState } from "react";
import { useWebSocket } from "../hooks/useWebSocket";

export default function NotificationListener() {
  const [notifications, setNotifications] = useState<string[]>([]);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    setToken(savedToken);
  }, []);

  // useWebSocket(token ?? "", (msg) => {
  //   setNotifications((prev) => [...prev, msg.data]);
  // });

  return (
    <div className="p-4">
      <h2 className="text-lg font-semibold">Notifications</h2>
      <ul className="list-disc ml-5">
        {notifications.map((note, idx) => (
          <li key={idx}>{note}</li>
        ))}
      </ul>
    </div>
  );
}
