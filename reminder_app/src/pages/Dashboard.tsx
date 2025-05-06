import { useEffect, useState } from "react";
import { Table, Drawer, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";
import dayjs from "dayjs";
import { ReminderLog } from "../types/ReminderLog";

const statusColorMap: Record<"notified" | "completed" | "missed", string> = {
  notified: "blue",
  completed: "green",
  missed: "red",
};

export default function ReminderLogsDashboard() {
  const [logs, setLogs] = useState<ReminderLog[]>([]);
  const [selectedLog, setSelectedLog] = useState<ReminderLog | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setLogs([
        {
          _id: "1",
          reminder: "Pet A - Bữa tối",
          status: "completed",
          executedAt: "2025-05-05T20:00:00Z",
          createdAt: "2025-05-05T19:59:00Z",
        },
        {
          _id: "2",
          reminder: "Pet A - Bữa sáng",
          status: "missed",
          executedAt: "2025-05-05T08:00:00Z",
          createdAt: "2025-05-05T07:59:00Z",
        },
      ]);
      setLoading(false);
    }, 1000);
  }, []);

  const columns: ColumnsType<ReminderLog> = [
    {
      title: "Pet / Reminder",
      dataIndex: "reminder",
      key: "reminder",
    },
    {
      title: "ExecutedAt",
      dataIndex: "executedAt",
      key: "executedAt",
      render: (text) =>
        text ? dayjs(text).format("HH:mm - DD/MM/YYYY") : "Not done yet",
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => <Tag className="capitalize">{status}</Tag>,
    },
  ];

  return (
    <div className="p-4">
      <h1 className="text-2xl font-semibold my-4 mx-2">Reminder Pet History</h1>
      <Table
        columns={columns}
        dataSource={logs}
        loading={loading}
        rowKey="_id"
        onRow={(record) => ({
          onClick: () => setSelectedLog(record),
        })}
        className="cursor-pointer"
      />
      <Drawer
        title="Details"
        open={!!selectedLog}
        onClose={() => setSelectedLog(null)}
        width={400}
      >
        {selectedLog && (
          <div className="space-y-4">
            <p>
              <strong>Pet / Reminder:</strong> {selectedLog.reminder}
            </p>
            <p>
              <strong>Status:</strong>{" "}
              <Tag
                color={statusColorMap[selectedLog.status]}
                className="capitalize"
              >
                {selectedLog.status}
              </Tag>
            </p>
            <p>
              <strong>Executed at:</strong>{" "}
              {selectedLog.executedAt
                ? dayjs(selectedLog.executedAt).format("HH:mm - DD/MM/YYYY")
                : "Not done yet"}
            </p>
            <p>
              <strong>Created At:</strong>{" "}
              {selectedLog.createdAt
                ? dayjs(selectedLog.createdAt).format("HH:mm - DD/MM/YYYY")
                : "-"}
            </p>
          </div>
        )}
      </Drawer>
    </div>
  );
}
