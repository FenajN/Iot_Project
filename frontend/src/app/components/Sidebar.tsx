"use client";

import { useRouter, usePathname } from "next/navigation";

const items = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Reminders", href: "/admin/reminders" },
  { label: "Devices", href: "/admin/devices" },
  { label: "Pets", href: "/admin/pets" },
  { label: "Users", href: "/admin/users" },
  { label: "Settings", href: "/admin/settings" },
];

export default function Sidebar({ open }: { open: boolean }) {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <div
      className={`fixed top-16 left-0 h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 shadow-md px-4 py-6 w-64 z-40 transform transition-transform duration-300 ease-in-out 
        ${open ? "translate-x-0" : "-translate-x-full"} 
        md:translate-x-0 md:block`}
    >
      <div className="space-y-2">
        {items.map((item) => {
          const isActive = pathname.startsWith(item.href);

          return (
            <button
              key={item.href}
              onClick={() => router.push(item.href)}
              className={`w-full text-left px-4 py-2 rounded-lg font-medium transition-colors duration-200
                ${
                  isActive
                    ? "bg-blue-100 dark:bg-blue-600 text-blue-700 dark:text-white shadow-sm"
                    : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
