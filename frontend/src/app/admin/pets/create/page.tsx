import PetForm from "@/app/components/PetForm";
import { createPet } from "@/app/services/petService";
import { redirect } from "next/navigation";

export default function CreatePetPage() {
  const handleCreate = async (data: any) => {
    "use server";
    await createPet(data);
    redirect("/admin/pets");
  };

  return (
    <div className="p-6">
      <PetForm onSubmit={handleCreate} />
    </div>
  );
}
