import React, { useEffect } from "react";
import { Avatar, Button, Dropdown, Menu } from "antd";
import { LogoutOutlined, UserOutlined } from "@ant-design/icons";
import { useAuth } from "../contexts/AuthContext";
import "../styles/Navbar.css";
import { useState } from "react";
import type { MenuProps } from "antd";

type MenuItem = Required<MenuProps>["items"][number];

const items: MenuItem[] = [
  {
    label: "User",
    key: "user",
    icon: <UserOutlined />,
  },
  {
    label: "Logout",
    key: "logout",
    icon: <LogoutOutlined />,
  },
];
const Navbar: React.FC = () => {
  const [current, setCurrent] = useState("");
  const { logout, user } = useAuth();

  const onClick: MenuProps["onClick"] = (e) => {
    setCurrent(e.key);
  };

  useEffect(() => {
    if (current == "logout") {
      logout();
    }
  }, [current]);

  return (
    <header className="navbar">
      <div className="navbar-left">
        <img src="/logo512.png" alt="Logo" className="logo" />
        <h1 className="title">Reminder Pets</h1>
      </div>
      <div className="navbar-right">
        {user && (
          <Dropdown
            menu={{
              onClick: onClick,
              selectedKeys: [current],
              items: items,
            }}
            trigger={["hover"]}
          >
            <div className="avatar-wrapper">
              <Avatar size={40} icon={<UserOutlined />} className="avatar" />
              <span className="user-name">{user.email}</span>
            </div>
          </Dropdown>
        )}
      </div>
    </header>
  );
};

export default Navbar;
