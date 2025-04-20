"use client";

import { useState, useEffect } from "react";
import { getDevices } from "@/app/services/deviceService";

type PetFormProps = {
  initialData?: any;
  onSubmit: (data: any) => void;
};

export default function PetForm({ initialData, onSubmit }: PetFormProps) {
  const [form, setForm] = useState({
    // owner: "",
    name: "",
    species: "",
    age: "",
    weight: "",
    device: "",
  });

  const [devices, setDevices] = useState<any[]>([]);

  useEffect(() => {
    const fetchDevices = async () => {
      const res = await getDevices();
      setDevices(res?.data);
    };

    fetchDevices();
  }, []);

  useEffect(() => {
    if (initialData) {
      setForm({
        // owner: initialData.owner || "",
        name: initialData.name || "",
        species: initialData.species || "",
        age: initialData.age?.toString() || "",
        weight: initialData.weight?.toString() || "",
        device: initialData.device || "",
      });
    }
  }, [initialData]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      ...form,
      age: form.age ? parseInt(form.age) : null,
      weight: form.weight ? parseFloat(form.weight) : null,
    };
    onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2 max-w-xl mx-auto">
      {/* Form Title */}
      <h2 className="text-2xl font-semibold text-center text-gray-700">
        {initialData ? "Update Pet" : "Create Pet"}
      </h2>

      {/* Form Fields */}
      {["name", "species", "age", "weight"].map((field) => (
        <div key={field}>
          <label className="block text-gray-700 text-sm font-medium mb-1 capitalize">
            {field}
          </label>
          <input
            name={field}
            value={form[field as keyof typeof form]}
            onChange={handleChange}
            className="w-full border border-gray-300 px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            type={["age", "weight"].includes(field) ? "number" : "text"}
            placeholder={`Enter ${field}`}
            required={["owner", "name", "species"].includes(field)}
          />
        </div>
      ))}

      {/* Device Selection */}
      <div>
        <label className="block text-gray-700 text-sm font-medium mb-1">
          Device
        </label>
        <select
          name="device"
          value={form.device}
          onChange={handleChange}
          className="w-full border border-gray-300 px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Select a device</option>
          {devices.map((device) => (
            <option key={device._id} value={device._id}>
              {device.serialNumber} ({device.owner})
            </option>
          ))}
        </select>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition duration-300"
      >
        {initialData ? "Update Pet" : "Create Pet"}
      </button>
    </form>
  );
}
