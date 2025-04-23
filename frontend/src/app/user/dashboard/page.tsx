"use client";

import { useEffect, useState } from "react";
import NotificationListener from "@/app/components/NotificationListener";

export default function DashboardPage() {
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const storedToken = localStorage.getItem("token"); // adjust key name as needed
    if (storedToken) {
      setToken(storedToken);
    }
  }, [token]);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Welcome to the Dashboard</h1>
      {/* {token && <NotificationListener token={token} />} */}
    </div>
  );
}
