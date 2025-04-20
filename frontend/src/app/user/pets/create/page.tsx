"use client";
import PetForm from "@/app/components/PetForm";
import { createPet } from "@/app/services/petService";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify"; // Importing the toast package

export default function CreatePetPage() {
  const router = useRouter();

  const handleCreate = async (data: any) => {
    try {
      await createPet(data);
      toast.success("Pet created successfully!"); // Success toast
      router.push("/pets"); // Redirect to the pet list page after successful update
    } catch (error) {
      toast.error("Create pet failed!"); // Error toast
    }
  };
  return (
    <div className="p-6">
      <PetForm onSubmit={handleCreate} />
    </div>
  );
}
