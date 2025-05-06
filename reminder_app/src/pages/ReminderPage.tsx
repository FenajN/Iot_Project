import React, { useEffect, useState } from "react";
import {
  Table,
  Input,
  Button,
  Modal,
  Form,
  message,
  TimePicker,
  Select,
  Switch,
  Checkbox,
  Spin,
} from "antd";
import { PlusOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import type { Reminder, ReminderPayload } from "../types/Reminder";
import type { Pet } from "../types/Pet";
import PageLayout from "../layouts/PageLayout";
import {
  createReminder,
  deleteReminder,
  getReminders,
  updateReminder,
} from "../services/reminderService";
import { getPets } from "../services/petService";

const { confirm } = Modal;
const { Option } = Select;

const ReminderPage: React.FC = () => {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [pets, setPets] = useState<Pet[]>([]);
  const [filteredReminders, setFilteredReminders] = useState<Reminder[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [currentReminder, setCurrentReminder] = useState<Reminder | null>(null);
  const [form] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();
  const [spinning, setSpinning] = useState(false);
  const repeatValue = Form.useWatch("repeat", form);
  const fetchData = async () => {
    try {
      setSpinning(true);
      const [reminderRes, petRes] = await Promise.all([
        getReminders(),
        getPets(),
      ]);
      setReminders(reminderRes?.data?.reminders || []);
      setPets(petRes?.data?.pets || []);
    } catch (err) {
      messageApi.error("Error when getting data");
    } finally {
      setSpinning(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const filtered = reminders?.filter((r) =>
      (r.time?.toLowerCase() || "").includes(searchQuery.toLowerCase())
    );
    setFilteredReminders(filtered);
  }, [searchQuery, reminders]);

  useEffect(() => {
    if (isModalVisible) {
      if (currentReminder) {
        form.setFieldsValue({
          pet: currentReminder.pet?._id || currentReminder.pet,
          time: dayjs(currentReminder.time, "HH:mm"),
          repeat: currentReminder.repeat,
          customDays: currentReminder.customDays,
          isActive: currentReminder.isActive,
          syncWithGoogle: currentReminder.syncWithGoogle,
        });
      } else {
        form.resetFields();
      }
    }
  }, [isModalVisible, currentReminder, form]);

  const handleAddReminder = () => {
    setCurrentReminder(null);
    setIsModalVisible(true);
  };

  const handleEditReminder = (reminder: Reminder) => {
    setCurrentReminder(reminder);
    setIsModalVisible(true);
  };

  const handleDeleteReminder = (reminder: Reminder) => {
    confirm({
      title: "Do you want to delete reminder?",
      content: `Pet: ${
        typeof reminder.pet === "object" ? reminder.pet.name : reminder.pet
      }, Time: ${reminder.time}`,
      okText: "Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: async () => {
        try {
          deleteReminder(reminder._id);
          messageApi.success("Delete reminder successfully");
          fetchData();
        } catch (err) {
          messageApi.error("Error when deleting");
        }
      },
    });
  };

  const handleSaveReminder = async (values: any) => {
    const fullData: ReminderPayload = {
      pet: values.pet,
      time: values.time.format("HH:mm"),
      repeat: values.repeat,
      customDays: values.customDays,
      isActive: values.isActive ?? true,
      syncWithGoogle: values.syncWithGoogle ?? false,
    };

    try {
      if (currentReminder) {
        updateReminder(currentReminder._id, fullData);
        messageApi.success("Update successfully");
      } else {
        createReminder(fullData);
        messageApi.success("Created successfully");
      }
      setIsModalVisible(false);
      fetchData();
    } catch (err) {
      messageApi.error("Error when saving");
    }
  };

  return (
    <PageLayout selectedKey="/reminders">
      {contextHolder}
      <Spin spinning={spinning} fullscreen />
      <div style={{ padding: 12 }}>
        <div style={{ marginBottom: 16 }}>
          <Input
            placeholder="Seach pet or time"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ width: 300 }}
          />
        </div>

        <Table
          rowKey="_id"
          dataSource={filteredReminders}
          pagination={false}
          columns={[
            {
              title: "Pet",
              dataIndex: "pet",
              render: (pet) => (typeof pet === "object" ? pet.name : pet),
            },
            {
              title: "Time",
              dataIndex: "time",
              render: (time) => dayjs(time, "HH:mm").format("HH:mm"),
            },
            {
              title: "Repeat",
              dataIndex: "repeat",
              render: (val) => {
                switch (val) {
                  case "daily":
                    return "Hàng ngày";
                  case "weekly":
                    return "Hàng tuần";
                  case "custom":
                    return "Tùy chọn";
                  default:
                    return "Không";
                }
              },
            },
            {
              title: "Status",
              dataIndex: "isActive",
              render: (val) => (val ? "✔️" : "❌"),
            },
            {
              title: "Action",
              render: (_, record) => (
                <div style={{ display: "flex", gap: 4 }}>
                  <Button
                    type="link"
                    onClick={() => handleEditReminder(record)}
                  >
                    Edit
                  </Button>
                  <Button
                    danger
                    type="link"
                    onClick={() => handleDeleteReminder(record)}
                  >
                    Delete
                  </Button>
                </div>
              ),
            },
          ]}
        />

        <Button
          type="primary"
          shape="circle"
          icon={<PlusOutlined />}
          size="large"
          onClick={handleAddReminder}
          style={{ position: "fixed", bottom: 24, right: 24 }}
        />

        <Modal
          title={currentReminder ? "Update reminder" : "Create reminder"}
          open={isModalVisible}
          onCancel={() => setIsModalVisible(false)}
          footer={null}
          destroyOnClose
        >
          <Form form={form} layout="vertical" onFinish={handleSaveReminder}>
            <Form.Item
              name="pet"
              label="Pet"
              rules={[{ required: true, message: "Choose pet" }]}
            >
              <Select placeholder="Choose pet">
                {pets?.map((pet) => (
                  <Option key={pet._id} value={pet._id}>
                    {pet.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="time"
              label="Time"
              rules={[{ required: true, message: "Please choose time" }]}
            >
              <TimePicker format="HH:mm" />
            </Form.Item>

            <Form.Item name="repeat" label="Repeat">
              <Select placeholder="Choose repeat mode">
                <Option value="daily">Daily</Option>
                <Option value="weekly">Weekly</Option>
                <Option value="custom">Custom</Option>
              </Select>
            </Form.Item>

            {repeatValue === "custom" && (
              <Form.Item name="customDays" label="Select days">
                <Checkbox.Group
                  options={[
                    { label: "Sun", value: 0 },
                    { label: "Mon", value: 1 },
                    { label: "Tues", value: 2 },
                    { label: "Wed", value: 3 },
                    { label: "Thurs", value: 4 },
                    { label: "Fri", value: 5 },
                    { label: "Sar", value: 6 },
                  ]}
                />
              </Form.Item>
            )}

            <Form.Item
              name="isActive"
              label="Kích hoạt"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>

            <Form.Item
              name="syncWithGoogle"
              label="Đồng bộ Google"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit" block>
                {currentReminder ? "Cập nhật" : "Tạo mới"}
              </Button>
            </Form.Item>
          </Form>
        </Modal>
      </div>
    </PageLayout>
  );
};

export default ReminderPage;
