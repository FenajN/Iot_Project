"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import DeviceForm from "@/app/components/DeviceForm";
import { getDeviceById, updateDevice } from "@/app/services/deviceService";
import Loading from "@/app/components/Loading";

export default function EditDevicePage() {
  const router = useRouter();
  const { id } = useParams();
  const [device, setDevice] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (id) {
      const fetchDevice = async () => {
        try {
          const data = await getDeviceById(id as string);
          setDevice(data);
        } catch (error) {
          console.error("Failed to fetch device", error);
        } finally {
          setLoading(false);
        }
      };
      fetchDevice();
    }
  }, [id]);

  if (loading) {
    return <Loading />; // Show loading component when fetching devices
  }

  const handleSubmit = async (data: any) => {
    try {
      await updateDevice(id as string, data);
      router.push("/admin/devices");
    } catch (error) {
      console.error("Failed to update device", error);
    }
  };

  if (!device) return <p>Loading...</p>;

  return (
    <div className="p-4">
      <DeviceForm onSubmit={handleSubmit} defaultValues={device} />
    </div>
  );
}
