import api from "../lib/axios";

let mockDevices = [
  {
    _id: "1",
    owner: "user1",
    serialNumber: "SN12345",
    isActive: true,
    lastSynced: new Date().toISOString(),
  },
  {
    _id: "2",
    owner: "user2",
    serialNumber: "SN67890",
    isActive: false,
    lastSynced: new Date().toISOString(),
  },
];

// Simulate delay
const delay = (ms) => new Promise((res) => setTimeout(res, ms));
export const getDevices = async () => {
  await delay(300); // Simulate API delay
  return mockDevices;
  // const res = await api.get("/devices");
  // return res.data;
};

export const getDeviceById = async (id) => {
  await delay(300);
  return mockDevices.find((device) => device._id === id);
  // const res = await api.get(`/devices/${id}`);
  // return res.data;
};

export const createDevice = async (data) => {
  await delay(300);
  const newDevice = { ...data, _id: Date.now().toString() };
  mockDevices.push(newDevice);
  return newDevice;
  // const res = await api.post("/devices", data);
  // return res.data;
};

export const updateDevice = async (id, data) => {
  await delay(300);
  mockDevices = mockDevices.map((device) =>
    device._id === id ? { ...device, ...updatedData } : device
  );
  return { success: true };
  // const res = await api.put(`/devices/${id}`, data);
  // return res.data;
};

export const deleteDevice = async (id) => {
  await delay(300);
  mockDevices = mockDevices.filter((device) => device._id !== id);
  return { success: true };
  // const res = await api.delete(`/devices/${id}`);
  // return res.data;
};
