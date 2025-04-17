import api from "../lib/axios";

let mockPets = [
  {
    _id: "1",
    owner: "user1",
    name: "Buddy",
    species: "Dog",
    age: 3,
    weight: 12.5,
    device: "SN12345",
    deviceId: "1",
    createdAt: new Date().toISOString(),
  },
  {
    _id: "2",
    owner: "user2",
    name: "Milo",
    species: "Cat",
    age: 2,
    weight: 4.3,
    device: "SN67890",
    deviceId: "2",
    createdAt: new Date().toISOString(),
  },
];

// Simulate delay
const delay = (ms) => new Promise((res) => setTimeout(res, ms));
export const getPets = async () => {
  await delay(300);
  return mockPets;
  // const res = await api.get("/pets");
  // return res.data;
};

export const getPetById = async (id) => {
  await delay(300);
  return mockPets.find((pet) => pet._id === id);
  // const res = await api.get(`/pets/${id}`);
  // return res.data;
};

export const createPet = async (data) => {
  await delay(300);
  const newPet = {
    ...data,
    _id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  };
  mockPets.push(newPet);
  return newPet;
  // const res = await api.post("/pets", data);
  // return res.data;
};

export const updatePet = async (id, updatedData) => {
  await delay(300);
  mockPets = mockPets.map((pet) =>
    pet._id === id ? { ...pet, ...updatedData } : pet
  );
  return { success: true };
  // const res = await api.put(`/pets/${id}`, updatedData);
  // return res.data;
};

export const deletePet = async (id) => {
  await delay(300);
  mockPets = mockPets.filter((pet) => pet._id !== id);
  return { success: true };
  // const res = await api.delete(`/pets/${id}`);
  // return res.data;
};
