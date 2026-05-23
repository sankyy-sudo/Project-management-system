"use client";

import { useEffect, useMemo } from "react";
import { io } from "socket.io-client";

export const useSocket = () => {
  const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
  const socket = useMemo(() => {
    if (!token) return null;
    return io(process.env.NEXT_PUBLIC_SOCKET_URL ?? "http://localhost:5000", { auth: { token } });
  }, [token]);

  useEffect(() => {
    return () => {
      socket?.disconnect();
    };
  }, [socket]);
  return socket;
};
