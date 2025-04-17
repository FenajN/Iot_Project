"use client";

import { useState, useEffect } from "react";
import { getDevices } from "@/app/services/deviceService"; // Adjust if you need other data

type UserFormProps = {
  initialData?: any;
  onSubmit: (data: any) => void;
};

export default function UserForm({ initialData, onSubmit }: UserFormProps) {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    role: "User", // Default role is User
    avatar: "",
    devices: [] as string[], // Declare devices as an array of strings
  });

  const [devices, setDevices] = useState<any[]>([]);

  // Fetching devices (adjust if you don't need device info)
  useEffect(() => {
    async function fetchDevices() {
      const res = await getDevices();
      setDevices(res);
    }

    fetchDevices();
  }, []);

  // Populating the form when initialData is provided (for editing)
  useEffect(() => {
    if (initialData) {
      setForm({
        username: initialData.username || "",
        email: initialData.email || "",
        password: initialData.password || "",
        role: initialData.role || "User",
        avatar: initialData.avatar || "",
        devices: initialData.devices || [], // Optionally, adjust for multiple devices
      });
    }
  }, [initialData]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleDeviceChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    deviceId: string
  ) => {
    const { checked } = e.target;

    // Add or remove the device ID based on checkbox state
    setForm((prevForm) => {
      const updatedDevices = checked
        ? [...prevForm.devices, deviceId] // Add device if checked
        : prevForm.devices.filter((id) => id !== deviceId); // Remove device if unchecked

      return { ...prevForm, devices: updatedDevices };
    });
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setForm((prevForm) => ({
        ...prevForm,
        avatar: URL.createObjectURL(file), // Temporarily show the file locally
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form); // Pass the form data to the parent component
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2 max-w-3xl mx-auto">
      {/* Title */}
      <h1 className="text-3xl font-semibold text-gray-800 mb-6">
        {initialData ? "Update User" : "Create User"}
      </h1>

      {/* Avatar Display */}
      <div className="space-y-2 flex items-center flex-col">
        <label className="block text-sm font-medium text-gray-700">
          Avatar
        </label>
        <div className="flex items-center space-x-4">
          {form.avatar ? (
            <img
              src={form.avatar}
              alt="Avatar"
              className="w-24 h-24 rounded-full object-cover"
            />
          ) : (
            <img
              src="/assets/profile.png"
              alt="Avatar"
              className="w-24 h-24 rounded-full object-cover"
            />
          )}
        </div>
        <button
          type="button"
          className="mt-2 text-blue-600 hover:text-blue-800"
          onClick={() => document.getElementById("avatar-input")?.click()}
        >
          Change Avatar
        </button>
        <input
          id="avatar-input"
          type="file"
          accept="image/*"
          onChange={handleAvatarChange}
          className="hidden"
        />
      </div>

      {["username", "email", "password", "role"].map((field) => (
        <div key={field} className="space-y-1">
          <label className="block text-sm font-medium text-gray-700 capitalize">
            {field}
          </label>
          <input
            name={field}
            value={form[field as keyof typeof form]}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            type={field === "password" ? "password" : "text"}
            placeholder={`Enter ${field}`}
            required={["username", "email"].includes(field)} // Ensure username and email are required
          />
        </div>
      ))}

      <div className="space-y-1">
        <label className="block text-sm font-medium text-gray-700">Role</label>
        <select
          name="role"
          value={form.role}
          onChange={handleChange}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="User">User</option>
          <option value="Admin">Admin</option>
        </select>
      </div>

      <div className="space-y-1">
        <label className="block text-sm font-medium text-gray-700">
          Devices
        </label>
        <div className="space-y-3">
          {devices.map((device) => (
            <div key={device._id} className="flex items-center space-x-3">
              <input
                type="checkbox"
                id={device._id}
                name="devices"
                value={device._id}
                checked={form.devices.includes(device._id)} // Check if the device is selected
                onChange={(e) => handleDeviceChange(e, device._id)}
                className="h-5 w-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label htmlFor={device._id} className="text-sm text-gray-700">
                {device.serialNumber} ({device.owner})
              </label>
            </div>
          ))}
        </div>
      </div>

      <button
        type="submit"
        className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 transition duration-300"
      >
        {initialData ? "Update User" : "Create User"}
      </button>
    </form>
  );
}
