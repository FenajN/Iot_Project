import NotificationListener from "@/app/components/NotificationListener";

export default function DashboardPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Welcome to the Dashboard</h1>
      <NotificationListener />
    </div>
  );
}
