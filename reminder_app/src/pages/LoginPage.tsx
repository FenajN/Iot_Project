import React, { useEffect } from "react";
import {
  Form,
  Input,
  Button,
  Typography,
  Card,
  Checkbox,
  Row,
  Col,
  Space,
} from "antd";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { LoginPayload } from "../types/User";

const { Title, Link, Text } = Typography;

const LoginPage: React.FC = () => {
  const { login, user } = useAuth();
  const navigate = useNavigate();

  const onFinish = async (values: {
    username: string;
    password: string;
    remember: boolean;
  }) => {
    try {
      const payload: LoginPayload = {
        username: values.username,
        password: values.password,
      };
      const userData = await login(payload);
      navigate("/");
    } catch (error) {
      console.error("Login failed:", error);
    }
  };
  // console.log(user);
  // useEffect(() => {
  //   if (user) {
  //     navigate("/");
  //   }
  // }, [user]);

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        justifyContent: "center",
        alignItems: "center",
        background: "#f0f2f5",
        padding: "24px",
      }}
    >
      <Card
        style={{
          width: 420,
          padding: "32px 24px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
          borderRadius: 12,
        }}
      >
        <div
          className="flex flex-col items-center justify-center"
          style={{ textAlign: "center", marginBottom: 24 }}
        >
          <img
            src="/logo512.png"
            alt="Logo"
            style={{ width: 64, marginBottom: 12 }}
          />
          <Title level={3} style={{ margin: 0 }}>
            Login
          </Title>
        </div>

        <Form
          layout="vertical"
          onFinish={onFinish}
          initialValues={{ remember: true }}
        >
          <Form.Item
            label="Username"
            name="username"
            rules={[{ required: true, message: "Username is required!" }]}
          >
            <Input size="large" placeholder="Enter your username" />
          </Form.Item>

          <Form.Item
            label="Password"
            name="password"
            rules={[{ required: true, message: "Password is required!" }]}
          >
            <Input.Password size="large" placeholder="Enter your password" />
          </Form.Item>

          <Row justify="space-between" align="middle">
            <Col>
              <Form.Item name="remember" valuePropName="checked" noStyle>
                <Checkbox>Remember me</Checkbox>
              </Form.Item>
            </Col>
            <Col>
              <Link href="#" style={{ fontSize: 14 }}>
                Forgot password?
              </Link>
            </Col>
          </Row>

          <Form.Item style={{ marginTop: 24 }}>
            <Button type="primary" htmlType="submit" size="large" block>
              Login
            </Button>
          </Form.Item>
        </Form>

        <Space
          direction="vertical"
          style={{ width: "100%", textAlign: "center" }}
        >
          <Text type="secondary" style={{ fontSize: 13 }}>
            Need help?{" "}
            <Link href="mailto:support@example.com" style={{ fontSize: 13 }}>
              Contact Us
            </Link>
          </Text>
        </Space>
      </Card>
    </div>
  );
};

export default LoginPage;
