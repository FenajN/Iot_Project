"use client";
import { useState } from "react";

export default function DeviceForm({ onSubmit, defaultValues = {} }: any) {
  const [name, setName] = useState(defaultValues.name || "");
  const [serialNumber, setSerialNumber] = useState(
    defaultValues.serialNumber || ""
  );
  const [isActive, setIsActive] = useState(defaultValues.isActive ?? true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ name, serialNumber, isActive });
  };

  // Check if it's an update or create based on the presence of defaultValues
  const formTitle = defaultValues?.serialNumber
    ? "Update Device"
    : "Create Device";

  return (
    <div className="flex justify-center items-start min-h-screen py-6">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-lg shadow-md w-96 space-y-6"
      >
        <h2 className="text-2xl font-semibold text-center text-gray-700">
          {formTitle}
        </h2>

        <div>
          <input
            className="w-full border p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        {/* Serial Number Field */}
        <div>
          <input
            className="w-full border p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Serial Number"
            value={serialNumber}
            onChange={(e) => setSerialNumber(e.target.value)}
            required
          />
        </div>

        {/* Active Checkbox */}
        <div className="flex items-center">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="h-5 w-5 text-blue-600"
          />
          <span className="ml-3 text-gray-700">Active</span>
        </div>

        {/* Submit Button */}
        <button className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition duration-300">
          Save
        </button>
      </form>
    </div>
  );
}
