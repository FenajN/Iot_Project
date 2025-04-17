"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import UserForm from "@/app/components/UserForm"; // Adjust path to your UserForm component
import { getUserById, updateUser } from "@/app/services/userService"; // Adjust path to your userService

export default function EditUserPage() {
  const router = useRouter();
  const { id } = useParams(); // Fetch the user ID from the URL params
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    if (id) {
      const fetchUser = async () => {
        try {
          const data = await getUserById(id as string); // Fetch the user data by ID
          setUser(data); // Set the user data to state
        } catch (error) {
          console.error("Failed to fetch user", error);
        }
      };
      fetchUser();
    }
  }, [id]);

  const handleSubmit = async (data: any) => {
    try {
      await updateUser(id as string, data); // Call the update service to save changes
      router.push("/admin/users"); // Redirect to the user list page after successful update
    } catch (error) {
      console.error("Failed to update user", error);
    }
  };

  if (!user) return <p>Loading...</p>; // Show loading state if the user data is still being fetched

  return (
    <div className="p-6">
      <UserForm initialData={user} onSubmit={handleSubmit} />
    </div>
  );
}
