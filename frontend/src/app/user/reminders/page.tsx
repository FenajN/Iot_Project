"use client";
import Link from "next/link";
import { getReminders } from "@/app/services/reminderService"; // Assuming you have a reminder service
import { useRouter } from "next/navigation"; // Import useRouter
import { useEffect, useState } from "react";
import Loading from "@/app/components/Loading";
import Pagination from "@/app/components/Pagination"; // Assuming you have a pagination component
import { Edit, FileText } from "lucide-react"; // Import icons from Lucide

function formatDate(date: string) {
  const d = new Date(date);

  const hours = d.getUTCHours().toString().padStart(2, "0");
  const minutes = d.getUTCMinutes().toString().padStart(2, "0");
  const seconds = d.getUTCSeconds().toString().padStart(2, "0");

  const day = d.getUTCDate();
  const month = d.getUTCMonth() + 1; // Months are 0-based
  const year = d.getUTCFullYear();

  return `${hours}:${minutes}:${seconds} ${day}/${month}/${year}`;
}

export interface Pet {
  _id: string;
  owner: string;
  name: string;
  species: string;
  age?: number; // optional because "peter" has no age
  weight: number;
  createdAt: string;
  updatedAt: string;
  __v: number;
  device?: string; // optional because not all pets have device
}

export interface Reminder {
  _id: string;
  user: string;
  pet: Pet;
  time: string;
  repeat: "daily" | "weekly" | "custom";
  customDays: number[];
  isActive: boolean;
  syncWithGoogle: boolean;
  lastExecutedAt?: string; // optional!
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export default function ReminderListPage() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const router = useRouter(); // Initialize useRouter
  const itemsPerPage = 5; // Set how many items to display per page
  const [currentPage, setCurrentPage] = useState(0);

  const offset = currentPage * itemsPerPage;
  const currentItems = reminders?.slice(offset, offset + itemsPerPage);
  const pageCount = Math.ceil(reminders.length / itemsPerPage);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getReminders();
        console.log(data?.data?.reminders);
        setReminders(data?.data?.reminders as Reminder[]);
      } catch (err) {
        console.error("Error fetching reminders:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return <Loading />; // Show loading component when fetching devices
  }

  return (
    <div className="p-6">
      <div className="flex justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
          Reminders
        </h1>
        <Link
          href="/reminders/create"
          className="inline-block bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition duration-200 shadow-sm"
        >
          + Add New
        </Link>
      </div>

      <div className="overflow-x-auto rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-100 dark:bg-gray-800">
            <tr>
              {[
                "Pet",
                "Time",
                "Repeat",
                "Status",
                "Last Executed",
                "Actions",
              ].map((heading) => (
                <th
                  key={heading}
                  className="px-6 py-3 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-100 dark:divide-gray-700">
            {currentItems.map((r: any) => (
              <tr
                key={r._id}
                className="hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
              >
                <td className="px-6 py-4 text-sm text-gray-800 dark:text-gray-200">
                  {r.pet.name}
                </td>
                <td className="px-6 py-4 text-sm text-gray-800 dark:text-gray-200">
                  {r.time}
                </td>
                <td className="px-6 py-4 text-sm text-gray-800 dark:text-gray-200">
                  {r.repeat}
                </td>
                <td className="px-6 py-4 text-sm text-gray-800 dark:text-gray-200">
                  {r.isActive ? "✅" : "❌"}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                  {r.lastExecutedAt ? formatDate(r.lastExecutedAt) : "N/A"}
                </td>
                <td className="px-6 py-4 text-sm flex gap-4">
                  <Link
                    href={`/reminders/${r._id}`}
                    className="flex items-center text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-medium transition"
                    title="Edit Reminder"
                  >
                    <Edit className="mr-2" />
                  </Link>
                  <Link
                    href={`/reminderlogs/${r._id}`}
                    className="flex items-center text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-medium transition"
                    title="View Logs"
                  >
                    <FileText className="mr-2" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination
          pageCount={pageCount}
          currentPage={currentPage}
          onPageChange={(selected) => setCurrentPage(selected)}
        />
      </div>
    </div>
  );
}
