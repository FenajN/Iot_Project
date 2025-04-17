"use client";

import { useState, useEffect } from "react";
import { getPets } from "@/app/services/petService"; // Assume you have services to fetch users and pets

type ReminderFormProps = {
  initialData?: any;
  onSubmit: (data: any) => void;
};

export default function ReminderForm({
  initialData,
  onSubmit,
}: ReminderFormProps) {
  const [form, setForm] = useState({
    user: "",
    pet: "",
    time: "",
    repeat: "daily",
    customDays: [] as number[], // Explicitly define customDays as a number array
    isActive: true,
    syncWithGoogle: false,
  });

  const [users, setUsers] = useState<any[]>([]);
  const [pets, setPets] = useState<any[]>([]);

  useEffect(() => {
    async function fetchData() {
      // const usersRes = await getUsers();  // Fetch users (if needed for dropdown)
      const petsRes = await getPets(); // Fetch pets (if needed for dropdown)
      // setUsers(usersRes);
      setPets(petsRes);
    }

    fetchData();
  }, []);

  useEffect(() => {
    if (initialData) {
      setForm({
        user: initialData.user || "",
        pet: initialData.petId || "",
        time: initialData.time || "",
        repeat: initialData.repeat || "daily",
        customDays: initialData.customDays || [],
        isActive: initialData.isActive ?? true,
        syncWithGoogle: initialData.syncWithGoogle ?? false,
      });
    }
  }, [initialData]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({
      ...form,
      [e.target.name]: e.target.checked,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 max-w-3xl mx-auto p-6 bg-white shadow-lg rounded-lg"
    >
      {/* Form Title */}
      <h2 className="text-3xl font-semibold text-center text-gray-800">
        {initialData ? "Update Reminder" : "Create Reminder"}
      </h2>

      {/* User Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          User
        </label>
        <select
          name="user"
          value={form.user}
          onChange={handleChange}
          className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-300"
          required
        >
          <option value="">Select a User</option>
          {users.map((user) => (
            <option key={user._id} value={user._id}>
              {user.name}
            </option>
          ))}
        </select>
      </div>

      {/* Pet Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Pet
        </label>
        <select
          name="pet"
          value={form.pet}
          onChange={handleChange}
          className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-300"
          required
        >
          <option value="">Select a Pet</option>
          {pets.map((pet) => (
            <option key={pet._id} value={pet._id}>
              {pet.name}
            </option>
          ))}
        </select>
      </div>

      {/* Time Input */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Time
        </label>
        <input
          name="time"
          type="datetime-local"
          value={form.time}
          onChange={handleChange}
          className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-300"
          required
        />
      </div>

      {/* Repeat Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Repeat
        </label>
        <select
          name="repeat"
          value={form.repeat}
          onChange={handleChange}
          className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-300"
        >
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="custom">Custom</option>
        </select>
      </div>

      {/* Custom Days Input (for custom repeat) */}
      {form.repeat === "custom" && (
        <div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              "Sunday",
              "Monday",
              "Tuesday",
              "Wednesday",
              "Thursday",
              "Friday",
              "Saturday",
            ].map((day, index) => (
              <div key={index}>
                <label className="inline-flex items-center space-x-2">
                  <input
                    type="checkbox"
                    name="customDays"
                    value={index} // Use index as the numeric value for the day
                    checked={form.customDays.includes(index)}
                    onChange={() => {
                      setForm({
                        ...form,
                        customDays: form.customDays.includes(index)
                          ? form.customDays.filter((d) => d !== index) // Remove number
                          : [...form.customDays, index], // Add number
                      });
                    }}
                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{day}</span>
                </label>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Is Active Checkbox */}
      <div>
        <label className="flex items-center text-sm text-gray-700 gap-2">
          <input
            type="checkbox"
            name="isActive"
            checked={form.isActive}
            onChange={handleCheckboxChange}
            className="h-5 w-5 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
          />
          Active
        </label>
      </div>

      {/* Sync with Google Checkbox */}
      <div>
        <label className="flex items-center text-sm text-gray-700 gap-2">
          <input
            type="checkbox"
            name="syncWithGoogle"
            checked={form.syncWithGoogle}
            onChange={handleCheckboxChange}
            className="h-5 w-5 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
          />
          Sync with Google
        </label>
      </div>

      <button
        type="submit"
        className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-300"
      >
        {initialData ? "Update Reminder" : "Create Reminder"}
      </button>
    </form>
  );
}
