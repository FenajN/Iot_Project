"use client";
import Link from "next/link";
import { getUsers } from "@/app/services/userService"; // Assuming you have a similar service for users
import { useEffect, useState } from "react";
import Loading from "@/app/components/Loading";
import Pagination from "@/app/components/Pagination"; // Assuming you have a pagination componen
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

export default function UserListPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const itemsPerPage = 5; // Set how many items to display per page
  const [currentPage, setCurrentPage] = useState(0);

  const offset = currentPage * itemsPerPage;
  const currentItems = users.slice(offset, offset + itemsPerPage);
  const pageCount = Math.ceil(users.length / itemsPerPage);

  useEffect(() => {
    async function fetchUsers() {
      try {
        const userData = await getUsers();
        setUsers(userData);
      } catch (error) {
        console.error("Error fetching pets:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchUsers();
  }, []);

  if (loading) {
    return <Loading />;
  }
  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-semibold text-gray-800">Users</h1>
        <Link
          href="/admin/users/create"
          className="text-blue-600 hover:text-blue-800 font-medium rounded-lg px-4 py-2 border-2 border-blue-600 hover:border-blue-800 transition duration-300"
        >
          Add New
        </Link>
      </div>
      <div className="overflow-x-auto bg-white shadow-xl rounded-lg border border-gray-200">
        <table className="min-w-full table-auto">
          <thead>
            <tr className="bg-gray-100 text-gray-600 text-sm font-medium">
              <th className="px-6 py-3 text-left">Name</th>
              <th className="px-6 py-3 text-left">Email</th>
              <th className="px-6 py-3 text-left">Role</th>
              <th className="px-6 py-3 text-left">Created At</th>
              <th className="px-6 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentItems.map((user: any) => (
              <tr
                key={user._id}
                className="hover:bg-gray-50 transition duration-300"
              >
                <td className="px-6 py-4 text-sm text-gray-700">
                  {user.username}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                  {user.email}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">{user.role}</td>
                <td className="px-6 py-4 text-sm text-gray-700">
                  {formatDate(user.lastLoggedOutAt)}
                </td>
                <td className="px-6 py-4 text-sm">
                  <Link
                    href={`/admin/users/${user._id}`}
                    className="text-blue-500 hover:text-blue-700 font-medium transition duration-300"
                  >
                    Edit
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
