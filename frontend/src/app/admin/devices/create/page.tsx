"use client";
import { useRouter } from "next/navigation";
import DeviceForm from "@/app/components/DeviceForm";
import { createDevice } from "@/app/services/deviceService"; // Ensure this service exists

export default function CreateDevicePage() {
  const router = useRouter();

  const handleSubmit = async (data: any) => {
    await createDevice(data);
    router.push("/admin/devices");
  };

  return (
    <div className="p-4">
      <DeviceForm onSubmit={handleSubmit} />
    </div>
  );
}
