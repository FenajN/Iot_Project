// DevicePage.tsx

import React, { useState, useEffect } from "react";
import {
  Table,
  Input,
  Button,
  Modal,
  Form,
  message,
  Col,
  Row,
  InputNumber,
  Switch,
  Spin,
} from "antd";
import { PlusOutlined } from "@ant-design/icons";
import PageLayout from "../layouts/PageLayout";
import { Device } from "../types/Device";
import { ColumnsType } from "antd/es/table";
import useMessage from "antd/es/message/useMessage";
import {
  createDevice,
  deleteDevice,
  getDevices,
  updateDevice,
} from "../services/deviceService";
import dayjs from "dayjs";

const { confirm } = Modal;

const DeviceFormFields: React.FC = () => {
  const form = Form.useFormInstance();

  return (
    <>
      <Row gutter={16}>
        <Col span={24}>
          <Form.Item
            name="serialNumber"
            label="Số serial"
            rules={[{ required: true, message: "Vui lòng nhập số serial" }]}
          >
            <Input placeholder="Số serial thiết bị" />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={24}>
          <Form.Item name="isActive" label="Kích hoạt">
            <Switch />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={24}>
          <Form.Item name="lastSynced" label="Lần đồng bộ cuối">
            <Input placeholder="Ngày đồng bộ cuối (tuỳ chọn)" />
          </Form.Item>
        </Col>
      </Row>
    </>
  );
};

const DevicePage: React.FC = () => {
  const [spinning, setSpinning] = React.useState(false);

  const [devices, setDevices] = useState<Device[]>([]);
  const [filteredDevices, setFilteredDevices] = useState<Device[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [currentDevice, setCurrentDevice] = useState<Device | null>(null);
  const [form] = Form.useForm();
  const [messageApi, contextHolder] = useMessage();

  useEffect(() => {
    const filtered = devices.filter((device) =>
      device.serialNumber.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredDevices(filtered);
  }, [searchQuery, devices]);

  useEffect(() => {
    if (isModalVisible) {
      if (currentDevice) {
        form.setFieldsValue(currentDevice);
      } else {
        form.resetFields();
      }
    }
  }, [isModalVisible, currentDevice, form]);

  useEffect(() => {
    fetchDevices();
  }, []);

  const fetchDevices = async () => {
    try {
      setSpinning(true);
      const data = await getDevices();
      console.log(data?.data);
      setDevices(data?.data);
      setSpinning(false);
    } catch (error) {
      setSpinning(false);
      messageApi.error("Error when get data");
    }
  };
  console.log(devices);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handleAddDevice = () => {
    setCurrentDevice(null);
    setIsModalVisible(true);
  };

  const handleEditDevice = (device: Device) => {
    setCurrentDevice(device);
    setIsModalVisible(true);
  };

  const handleDeleteWithConfirm = (device: Device) => {
    confirm({
      title: "Do you want to delete this device ?",
      content: device.serialNumber,
      okText: "Delete",
      okType: "danger",
      cancelText: "Cancel",
      centered: true,
      onOk: async () => {
        try {
          deleteDevice(device._id);
          messageApi.success("Delete device successfully");
          fetchDevices();
        } catch (error) {
          messageApi.error("Device is attached with pet");
        }
      },
    });
  };

  const handleSaveDevice = async (values: any) => {
    const dataToSave: Device = { ...values };

    try {
      if (currentDevice) {
        const updated = await updateDevice(currentDevice._id, dataToSave);
        const updatedDevices = devices.map((device) =>
          device._id === updated._id ? { ...updated, ...values } : device
        );
        setDevices(updatedDevices);
        messageApi.success("Update device successfully");
      } else {
        const created = await createDevice(dataToSave);
        setDevices([...devices, created]);
        messageApi.success("Create device successfully!");
      }
    } catch (error) {
      messageApi.error("Error when updating device");
    }

    setIsModalVisible(false);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
  };

  const columns: ColumnsType<Device> = [
    { title: "Serial Number", dataIndex: "serialNumber", key: "serialNumber" },
    {
      title: "Status",
      key: "isActive",
      render: (_, record: Device) => (
        <span>{record?.isActive ? "Active" : "Unactive"}</span>
      ),
    },
    {
      title: "Last Synced",
      key: "lastSynced",
      render: (_, record: Device) => (
        <span>{dayjs(record.lastSynced).format("DD/MM/YYYY HH:mm")}</span>
      ),
    },
    {
      title: "Action",
      key: "action",
      render: (_, record: Device) => (
        <div style={{ display: "flex", gap: "4px" }}>
          <Button type="link" onClick={() => handleEditDevice(record)}>
            Edit
          </Button>
          <Button
            type="link"
            danger
            onClick={() => handleDeleteWithConfirm(record)}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <PageLayout selectedKey="/devices">
      {contextHolder}
      <Spin spinning={spinning} percent="auto" fullscreen />

      <div style={{ padding: 12 }}>
        <div style={{ marginBottom: 16 }}>
          <Input
            placeholder="Search device"
            value={searchQuery}
            onChange={handleSearchChange}
            style={{ width: 300 }}
          />
        </div>

        <Table
          columns={columns}
          dataSource={filteredDevices}
          rowKey="_id"
          pagination={false}
          style={{ marginBottom: 24 }}
        />

        <Button
          type="primary"
          shape="circle"
          icon={<PlusOutlined />}
          size="large"
          onClick={handleAddDevice}
          style={{ position: "fixed", bottom: 24, right: 24, zIndex: 1000 }}
        />

        <Modal
          title={currentDevice ? "Update" : "Create"}
          open={isModalVisible}
          onCancel={handleCancel}
          footer={null}
          destroyOnClose
          forceRender
        >
          <Form form={form} layout="vertical" onFinish={handleSaveDevice}>
            <DeviceFormFields />
            <Form.Item>
              <Button type="primary" htmlType="submit" block>
                {currentDevice ? "Update" : "Create"}
              </Button>
            </Form.Item>
          </Form>
        </Modal>
      </div>
    </PageLayout>
  );
};

export default DevicePage;
