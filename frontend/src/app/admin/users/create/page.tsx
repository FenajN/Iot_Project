import UserForm from "@/app/components/UserForm"; // Adjust path as necessary
import { createUser } from "@/app/services/userService"; // Adjust path if necessary
import { redirect } from "next/navigation";

export default function CreateUserPage() {
  const handleCreate = async (data: any) => {
    "use server";
    await createUser(data); // Make sure createUser handles the user creation logic
    redirect("/admin/users"); // Redirect to the users list page after creation
  };

  return (
    <div className="p-6">
      <UserForm onSubmit={handleCreate} />{" "}
    </div>
  );
}
