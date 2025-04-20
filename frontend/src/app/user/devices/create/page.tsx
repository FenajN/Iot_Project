"use client";
import { useRouter } from "next/navigation";
import DeviceForm from "@/app/components/DeviceForm";
import { createDevice } from "@/app/services/deviceService"; // Ensure this service exists
import { toast } from "react-toastify"; // Importing the toast package

export default function CreateDevicePage() {
  const router = useRouter();

  const handleSubmit = async (data: any) => {
    try {
      await createDevice(data);
      toast.success("Device registered successfully!"); // Success toast
      router.push("/admin/devices");
    } catch (error) {
      toast.error("Serial Number is existed!"); // Error toast
    }
  };

  return (
    <div className="p-4">
      <DeviceForm onSubmit={handleSubmit} />
    </div>
  );
}
