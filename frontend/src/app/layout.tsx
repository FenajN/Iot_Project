"use client";
import { Geist, Geist_Mono } from "next/font/google";
import { useState } from "react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import { AuthProvider } from "./context/authContext";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-100 dark:bg-gray-900`}
      >
        <AuthProvider>
          <ToastContainer />
          <Navbar onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />
          <Sidebar open={sidebarOpen} />
          <div className="pt-16 md:pl-64 p-4">{children}</div>
        </AuthProvider>
      </body>
    </html>
  );
}
