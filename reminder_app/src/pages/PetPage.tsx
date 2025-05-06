import React, { useEffect, useState } from "react";
import {
  Table,
  Input,
  Button,
  Modal,
  Form,
  message,
  Row,
  Col,
  InputNumber,
  Select,
  Spin,
} from "antd";
import { PlusOutlined } from "@ant-design/icons";
import PageLayout from "../layouts/PageLayout";
import { Pet } from "../types/Pet";
import { Device } from "../types/Device";
import { createPet, getPets, updatePet } from "../services/petService";
import { getDevices } from "../services/deviceService";
import dayjs from "dayjs";
import { ColumnsType } from "antd/es/table";

const { confirm } = Modal;

const weightUnits = [
  { label: "Kg", value: "kg" },
  { label: "Gr", value: "gr" },
];

const ageUnits = [
  { label: "Year", value: "year" },
  { label: "Month", value: "month" },
  { label: "Day", value: "day" },
];

const PetFormFields: React.FC<{ devices: Device[] }> = ({ devices }) => {
  const form = Form.useFormInstance();

  return (
    <>
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            name="name"
            label="Pet name"
            rules={[{ required: true, message: "Please enter pet name" }]}
          >
            <Input placeholder="Pet name" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="species"
            label="Species"
            rules={[{ required: true, message: "Enter species" }]}
          >
            <Input placeholder="Species" />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item name="weight" label="Weight">
            <InputNumber placeholder="Weight" style={{ width: "100%" }} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="weightUnit" label="Weight unit">
            <Select placeholder="Choose weight unit">
              {weightUnits.map((unit) => (
                <Select.Option key={unit.value} value={unit.value}>
                  {unit.label}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item name="age" label="Age">
            <InputNumber placeholder="Age" style={{ width: "100%" }} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="ageUnit" label="Age unit">
            <Select placeholder="Choose age unit">
              {ageUnits.map((unit) => (
                <Select.Option key={unit.value} value={unit.value}>
                  {unit.label}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
        </Col>
      </Row>
      <Row>
        <Col span={12}>
          <Form.Item name="device" label="Device">
            <Select allowClear placeholder="Choose">
              {devices.map((device) => (
                <Select.Option key={device._id} value={device._id}>
                  {device.serialNumber}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
        </Col>
      </Row>
    </>
  );
};

const PetPage: React.FC = () => {
  const [spinning, setSpinning] = useState(false);
  const [pets, setPets] = useState<Pet[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [filteredPets, setFilteredPets] = useState<Pet[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [form] = Form.useForm();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [currentPet, setCurrentPet] = useState<Pet | null>(null);
  const [messageApi, contextHolder] = message.useMessage();

  useEffect(() => {
    fetchPetsAndDevices();
  }, []);

  const fetchPetsAndDevices = async () => {
    setSpinning(true);
    try {
      const petRes = await getPets();
      const deviceRes = await getDevices();
      setPets(petRes?.data?.pets || []);
      const usedDeviceIds = new Set(
        petRes?.data?.pets?.map((p: Pet) => p.device).filter(Boolean)
      );
      const availableDevices = deviceRes?.data?.filter(
        (d: Device) => !usedDeviceIds.has(d._id)
      );
      setDevices(availableDevices);
      setFilteredPets(petRes?.data?.pets || []);
    } catch (err) {
      messageApi.error("Lỗi khi tải dữ liệu");
    } finally {
      setSpinning(false);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value.toLowerCase();
    setSearchQuery(query);
    setFilteredPets(
      pets.filter((pet) => pet.name.toLowerCase().includes(query))
    );
  };

  const handleAddPet = () => {
    setCurrentPet(null);
    setIsModalVisible(true);
  };

  const handleEditPet = (pet: Pet) => {
    setCurrentPet(pet);
    setIsModalVisible(true);
  };

  const handleDeletePet = (pet: Pet) => {
    confirm({
      title: "Xác nhận xoá",
      content: pet.name,
      okText: "Xoá",
      okType: "danger",
      cancelText: "Hủy",
      centered: true,
      onOk: async () => {
        try {
          // await window.petAPI.deletePet(pet._id);
          messageApi.success("Đã xoá thú cưng");
          fetchPetsAndDevices();
        } catch {
          messageApi.error("Lỗi khi xoá");
        }
      },
    });
  };

  const handleSavePet = async (values: any) => {
    try {
      if (currentPet) {
        await updatePet(currentPet._id, values);
        messageApi.success("Update successfully");
      } else {
        await createPet(values);
        messageApi.success("Created successfully");
      }
      setIsModalVisible(false);
      fetchPetsAndDevices();
    } catch {
      messageApi.error("Có lỗi xảy ra");
    }
  };

  const columns: ColumnsType<Pet> = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Species",
      dataIndex: "species",
      key: "species",
    },
    {
      title: "Age",
      dataIndex: "age",
      key: "age",
    },
    {
      title: "Weight",
      key: "weight",
      render: (_, pet: Pet) => (pet.weight ? `${pet.weight} ` : "-"),
    },
    {
      title: "Device",
      key: "device",
      render: (_, pet: Pet) => pet.device,
    },
    {
      title: "Created Date",
      key: "createdAt",
      render: (_, pet: Pet) =>
        pet.createdAt ? dayjs(pet.createdAt).format("DD/MM/YYYY HH:mm") : "-",
    },
    {
      title: "Action",
      key: "action",
      render: (_, pet: Pet) => (
        <div style={{ display: "flex", gap: "8px" }}>
          <Button type="link" onClick={() => handleEditPet(pet)}>
            Edit
          </Button>
          <Button type="link" danger onClick={() => handleDeletePet(pet)}>
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <PageLayout selectedKey="/pets">
      {contextHolder}
      <Spin spinning={spinning} fullscreen />
      <div style={{ padding: 12 }}>
        <Input
          placeholder="Search pet name"
          value={searchQuery}
          onChange={handleSearchChange}
          style={{ width: 300, marginBottom: 16 }}
        />

        <Table
          columns={columns}
          dataSource={filteredPets}
          rowKey="_id"
          pagination={false}
        />

        <Button
          type="primary"
          shape="circle"
          icon={<PlusOutlined />}
          size="large"
          onClick={handleAddPet}
          style={{ position: "fixed", bottom: 24, right: 24 }}
        />

        <Modal
          title={currentPet ? "Edit pet" : "Add pet"}
          open={isModalVisible}
          onCancel={() => setIsModalVisible(false)}
          footer={null}
          destroyOnClose
        >
          <Form
            form={form}
            layout="vertical"
            initialValues={currentPet || {}}
            onFinish={handleSavePet}
          >
            <PetFormFields devices={devices} />
            <Form.Item>
              <Button type="primary" htmlType="submit" block>
                {currentPet ? "Update" : "Create"}
              </Button>
            </Form.Item>
          </Form>
        </Modal>
      </div>
    </PageLayout>
  );
};

export default PetPage;
