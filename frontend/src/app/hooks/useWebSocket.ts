// hooks/useWebSocket.ts
"use client";
import { useEffect, useRef } from "react";
import { useAuth } from "../context/authContext";

export const useWebSocket = (
  token: string | null,
  onMessage: (msg: MessageEvent) => void
) => {
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!token) {
      return;
    } // Don't connect without token

    const wsUrl = `ws://localhost:5000/notifications?token=${encodeURIComponent(
      token
    )}`;
    const socket = new WebSocket(wsUrl);
    socketRef.current = socket;

    socket.onopen = () => {
      console.log("WebSocket connected");
    };

    socket.onmessage = (message) => {
      onMessage(message);
    };

    socket.onerror = (error) => {
      console.error("WebSocket error:", error);
    };

    socket.onclose = () => {
      console.log("WebSocket closed");
    };

    return () => {
      socket.close();
    };
  }, [token, onMessage]);

  return socketRef;
};
