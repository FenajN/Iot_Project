import { useEffect, useState } from "react";
import { Table, Drawer, Tag, message } from "antd";
import type { ColumnsType } from "antd/es/table";
import dayjs from "dayjs";
import { ReminderLog } from "../types/ReminderLog";
import { fetchReminderLogs, deleteReminderLog } from "../services/reminderLogService";
import { Modal, Input, Select, Checkbox } from "antd";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts"

const statusColorMap: Record<"notified" | "completed" | "missed", string> = {
  notified: "blue",
  completed: "green",
  missed: "red",
};

export default function ReminderLogsDashboard() {
  const [petFilter, setPetFilter] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [logs, setLogs] = useState<ReminderLog[]>([]);
  const [selectedLog, setSelectedLog] = useState<ReminderLog | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadLogs = async () => {
      try {
        setLoading(true);
        const data = await fetchReminderLogs();

        const sorted = data.sort((a, b) =>
            new Date(b.executedAt || 0).getTime() - new Date(a.executedAt || 0).getTime()
        );

        setLogs(sorted);
        console.log("logs:", sorted[0]);


      } catch (err) {
        console.error("Failed to fetch logs:", err);
        message.error("Failed to load reminder logs");
      } finally {
        setLoading(false);
      }
    };

    loadLogs();
  }, []);

  const columns: ColumnsType<ReminderLog> = [
    {
      title: "Pet",
      key: "pet",
      sorter: (a, b) =>
          ((a.reminder as any)?.pet?.name || "").localeCompare((b.reminder as any)?.pet?.name || ""),
      render: (_, record) => (record.reminder as any)?.pet?.name || "Unknown",
    },
    {
      title: "Time",
      key: "time",
      sorter: (a, b) =>
          ((a.reminder as any)?.time || "").localeCompare((b.reminder as any)?.time || ""),
      render: (_, record) => (record.reminder as any)?.time || "No time",
    },
    {
      title: "Executed At",
      dataIndex: "executedAt",
      key: "executedAt",
      sorter: (a, b) =>
          new Date(a.executedAt || 0).getTime() -
          new Date(b.executedAt || 0).getTime(),
      render: (text) =>
          text ? dayjs(text).format("HH:mm - DD/MM/YYYY") : "Not done yet",
    },
    {
      title: "Status",
      key: "status",
      sorter: (a, b) => a.status.localeCompare(b.status),
      render: (_, record) => (
          <Tag color={statusColorMap[record.status]} className="capitalize">
            {record.status}
          </Tag>
      ),
    },
    {
      title: "Action",
      key: "action",
      width: 100,
      render: (_, record) => (
          <button
              onClick={(e) => {
                e.stopPropagation();
                Modal.confirm({
                  title: "Confirm delete",
                  content: "Are you sure you want to delete this log?",
                  okText: "Delete",
                  okType: "danger",
                  cancelText: "Cancel",
                  centered: true,
                  onOk: async () => {
                    try {
                      if (!record._id) return;
                      await deleteReminderLog(record._id);
                      setLogs((prev) => prev.filter((log) => log._id !== record._id));
                      message.success("Log deleted");
                    } catch (err) {
                      console.error(err);
                      message.error("Failed to delete log");
                    }
                  },
                });
              }}
              style={{
                background: "#ffecec",
                border: "1px solid #ff4d4f",
                cursor: "pointer",
                color: "#ff4d4f",
                borderRadius: 4,
                padding: "2px 6px",
                fontWeight: "bold",
              }}
              title="Delete"
          >
            Delete
          </button>
      ),
    },
  ];

  const filteredLogs = logs.filter((log) => {
    const reminder = log.reminder as any;
    const petName = reminder?.pet?.name?.toLowerCase() || "";
    const time = reminder?.time?.toLowerCase() || "";
    const status = log.status?.toLowerCase() || "";

    const matchesPet = !petFilter || petName === petFilter.toLowerCase();
    const matchesStatus = statusFilter.length === 0 || statusFilter.includes(status);
    const matchesQuery =
        petName.includes(searchQuery.toLowerCase()) ||
        time.includes(searchQuery.toLowerCase()) ||
        status.includes(searchQuery.toLowerCase());

    return matchesPet && matchesStatus && matchesQuery;
  });


  const statusStats = ["notified", "completed", "missed"].map((status) => ({
    name: status,
    value: filteredLogs.filter((log) => log.status === status).length,
  }));

  const statusColors = {
    notified: "#1890ff",
    completed: "#52c41a",
    missed: "#ff4d4f",
  };

  const filledStats = statusStats.filter(stat => stat.value > 0);
  const isSingleSegment = filledStats.length === 1;



  return (
      <div className="p-4">
        <h1 className="text-2xl font-semibold my-4 mx-2">Reminder Pet History</h1>
        <div className="flex flex-wrap gap-4 mb-4">
          <Input
              placeholder="Search pet, time or status"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{width: 250}}
          />

          <Select
              placeholder="Filter by pet"
              allowClear
              style={{width: 180}}
              onChange={(value) => setPetFilter(value)}
              options={Array.from(new Set(logs.map(l => (l.reminder as any)?.pet?.name || "Unknown"))).map(name => ({
                label: name,
                value: name,
              }))
              }
          />

          <Checkbox.Group
              options={[
                {label: "Notified", value: "notified"},
                {label: "Completed", value: "completed"},
                {label: "Missed", value: "missed"},
              ]}
              value={statusFilter}
              onChange={(val) => setStatusFilter(val as string[])}
          />
        </div>
        <div className="table-scroll-wrapper">
          <Table
              columns={columns}
              dataSource={filteredLogs}
              loading={loading}
              rowKey="_id"
              onRow={(record) => ({
                onClick: () => setSelectedLog(record),
              })}
              className="cursor-pointer"
          />
        </div>
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 32,
          marginBottom: 24,
          width: "100%"
        }}>
          <div style={{
            width: 320,
            height: 260,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "transparent"
          }}>
            {isSingleSegment ? (
                <svg width={220} height={220}>
                  <circle
                      cx={110}
                      cy={110}
                      r={80}
                      fill={statusColors[filledStats[0].name as keyof typeof statusColors]}
                  />
                </svg>
            ) : (
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                        data={statusStats}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        dataKey="value"
                        isAnimationActive={true}
                        activeIndex={-1}
                    >
                      {statusStats.map((entry, index) => (
                          <Cell
                              key={`cell-${index}`}
                              fill={statusColors[entry.name as keyof typeof statusColors]}
                          />
                      ))}
                    </Pie>
                    <Tooltip/>
                    <Legend/>
                  </PieChart>
                </ResponsiveContainer>
            )}
          </div>
          <div style={{
            minWidth: 150,
            background: "#fff",
            borderRadius: 10,
            boxShadow: "0 1px 8px #0001",
            padding: "16px 18px"
          }}>
            <div style={{fontWeight: 600, fontSize: 16, marginBottom: 8}}>Statistics:</div>
            {statusStats.map(stat => (
                <div key={stat.name} style={{
                  display: "flex", alignItems: "center", marginBottom: 6
                }}>
        <span style={{
          display: "inline-block",
          width: 12, height: 12, borderRadius: 6,
          background: statusColors[stat.name as keyof typeof statusColors],
          marginRight: 8
        }}/>
                  <span style={{textTransform: "capitalize", width: 80, display: "inline-block"}}>
          {stat.name}
        </span>
                  <span style={{fontWeight: 600}}>{stat.value}</span>
                </div>
            ))}
          </div>
        </div>
        <Drawer
            title="Details"
            open={!!selectedLog}
            onClose={() => setSelectedLog(null)}
            width={400}
        >
          {selectedLog && (
              <div className="space-y-4">
                <p>
                  <>
                    <strong>Pet:</strong> {(selectedLog.reminder as any)?.pet?.name || "Unknown"}<br/>
                    <strong>Time:</strong> {(selectedLog.reminder as any)?.time || "No time"}
                  </>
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
