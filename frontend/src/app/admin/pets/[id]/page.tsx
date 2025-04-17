"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import PetForm from "@/app/components/PetForm";
import { getPetById, updatePet } from "@/app/services/petService";

export default function EditPetPage() {
  const router = useRouter();
  const { id } = useParams(); // Fetch the pet ID from the URL params
  const [pet, setPet] = useState<any>(null);

  useEffect(() => {
    if (id) {
      const fetchPet = async () => {
        try {
          const data = await getPetById(id as string); // Fetch the pet data by ID
          setPet(data); // Set the pet data to state
        } catch (error) {
          console.error("Failed to fetch pet", error);
        }
      };
      fetchPet();
    }
  }, [id]);

  const handleSubmit = async (data: any) => {
    try {
      await updatePet(id as string, data); // Call the update service to save changes
      router.push("/admin/pets"); // Redirect to the pet list page after successful update
    } catch (error) {
      console.error("Failed to update pet", error);
    }
  };

  if (!pet) return <p>Loading...</p>; // Show loading state if the pet data is still being fetched

  return (
    <div className="p-6">
      <PetForm initialData={pet} onSubmit={handleSubmit} />
    </div>
  );
}
