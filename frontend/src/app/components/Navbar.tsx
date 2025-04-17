"use client";

import { useState } from "react";
import { Moon, Sun, Menu } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function Navbar({
  onToggleSidebar,
}: {
  onToggleSidebar: () => void;
}) {
  const router = useRouter();
  const [darkMode, setDarkMode] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false); // State to manage the dropdown menu visibility

  const toggleTheme = () => {
    setDarkMode((prev) => !prev);
    document.documentElement.classList.toggle("dark");
  };

  const toggleDropdown = () => {
    setIsDropdownOpen((prev) => !prev); // Toggle the dropdown menu visibility
  };

  return (
    <nav className="bg-white dark:bg-gray-900 shadow-md p-4 fixed top-0 left-0 right-0 z-50 flex justify-between items-center px-10">
      {/* Menu toggle on mobile */}
      <button
        onClick={onToggleSidebar}
        className="md:hidden text-gray-800 dark:text-gray-200 mr-2"
      >
        <Menu />
      </button>

      <div className="text-xl font-bold text-blue-600 dark:text-white">
        Pet Reminder
      </div>

      <div className="flex items-center gap-6 relative ">
        <button
          onClick={toggleTheme}
          className="text-gray-800 dark:text-gray-200 hover:text-blue-600"
        >
          {darkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        {/* Avatar and dropdown menu */}
        <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-blue-500">
          <Image
            src="/assets/profile.png"
            alt="Avatar"
            width={32}
            height={32}
            className="object-cover cursor-pointer"
            onClick={toggleDropdown} // Toggle the dropdown menu on avatar click
          />
          {isDropdownOpen && (
            <div className="absolute left-1/2 transform -translate-x-1/2 mt-2 w-30 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-md">
              <ul className="py-2 text-sm text-gray-700 dark:text-gray-200 text-center">
                <li className="px-4 py-2 hover:bg-gray-200 dark:hover:bg-gray-700 cursor-pointer">
                  Profile
                </li>
                <li
                  onClick={() => {
                    setIsDropdownOpen(false);
                    router.push("/auth/login");
                  }}
                  className="px-4 py-2 hover:bg-gray-200 dark:hover:bg-gray-700 cursor-pointer transition"
                >
                  Logout
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
