"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import PetForm from "@/app/components/PetForm";
import { getPetById, updatePet } from "@/app/services/petService";
import { toast } from "react-toastify"; // Importing the toast package

export default function EditPetPage() {
  const router = useRouter();
  const { id } = useParams(); // Fetch the pet ID from the URL params
  const [pet, setPet] = useState<any>(null);

  useEffect(() => {
    if (id) {
      const fetchPet = async () => {
        try {
          const data = await getPetById(id as string); // Fetch the pet data by ID
          setPet(data?.data); // Set the pet data to state
        } catch (error) {
          console.error("Failed to fetch pet", error);
        }
      };
      fetchPet();
    }
  }, [id]);

  const handleSubmit = async (data: any) => {
    try {
      await updatePet(id as string, data);
      toast.success("Pet updated successfully!"); // Success toast
      router.push("/pets");
    } catch (error) {
      toast.error("Device is already registered to another pet"); // Error toast
    }
  };

  if (!pet) return <p>Loading...</p>; // Show loading state if the pet data is still being fetched

  return (
    <div className="p-6">
      <PetForm initialData={pet} onSubmit={handleSubmit} />
    </div>
  );
}
