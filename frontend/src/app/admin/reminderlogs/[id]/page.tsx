"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getLogs } from "@/app/services/reminderLogService";

function formatDate(date: string) {
  const d = new Date(date);
  const hours = d.getUTCHours().toString().padStart(2, "0");
  const minutes = d.getUTCMinutes().toString().padStart(2, "0");
  const seconds = d.getUTCSeconds().toString().padStart(2, "0");
  const day = d.getUTCDate();
  const month = d.getUTCMonth() + 1;
  const year = d.getUTCFullYear();
  return `${hours}:${minutes}:${seconds} ${day}/${month}/${year}`;
}

function StatusBadge({ status }: { status: string }) {
  const base =
    "inline-flex items-center px-3 py-1 text-sm font-medium rounded-full";
  const styles: Record<string, string> = {
    Success: `${base} bg-green-100 text-green-800`,
    Failed: `${base} bg-red-100 text-red-800`,
    Pending: `${base} bg-yellow-100 text-yellow-800`,
    Default: `${base} bg-gray-100 text-gray-800`,
  };

  return <span className={styles[status] || styles.Default}>{status}</span>;
}

export default function ReminderLogsPage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = params;
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchLogs() {
      try {
        const res = await getLogs(id);
        setLogs(res);
      } catch (error) {
        console.error("Failed to fetch logs:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchLogs();
  }, [id]);

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Reminder Logs</h1>
        <Link
          href="/admin/reminders"
          className="text-blue-600 hover:text-blue-800 font-medium transition"
        >
          ← Back to Reminders
        </Link>
      </div>

      {loading ? (
        <div className="text-center text-gray-600 text-sm py-12">
          Loading...
        </div>
      ) : (
        <div className="overflow-x-auto bg-white rounded-xl shadow ring-1 ring-gray-200">
          <table className="min-w-full table-auto text-sm">
            <thead>
              <tr className="bg-gray-100 border-b border-gray-200">
                <th className="px-6 py-4 text-left font-semibold text-gray-700">
                  Status
                </th>
                <th className="px-6 py-4 text-left font-semibold text-gray-700">
                  Executed At
                </th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log: any, index: number) => (
                <tr
                  key={log._id}
                  className={`${
                    index % 2 === 0 ? "bg-white" : "bg-gray-50"
                  } hover:bg-blue-50 transition`}
                >
                  <td className="px-6 py-4">
                    <StatusBadge status={log.status} />
                  </td>
                  <td className="px-6 py-4 text-gray-800">
                    {formatDate(log.executedAt)}
                  </td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td
                    colSpan={2}
                    className="px-6 py-6 text-center text-gray-500 italic"
                  >
                    No logs available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
