import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../context/AuthContext.jsx";

export function useLiveUpdates() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("disconnected");

  useEffect(() => {
    if (!user) {
      setStatus("disconnected");
      return;
    }

    const socket = io({
      path: "/socket.io",
      withCredentials: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 10000,
    });

    socket.on("connect", () => {
      setStatus("connected");
      queryClient.invalidateQueries({ queryKey: ["board"] });
      queryClient.invalidateQueries({ queryKey: ["errand"] });
      queryClient.invalidateQueries({ queryKey: ["activity"] });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    });

    socket.on("disconnect", () => {
      setStatus("reconnecting");
    });

    socket.on("connect_error", () => {
      setStatus("reconnecting");
    });

    socket.on("board:invalidate", () => {
      queryClient.invalidateQueries({ queryKey: ["board"] });
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    });

    socket.on("errand:updated", (payload) => {
      if (payload?.errandId) {
        queryClient.invalidateQueries({ queryKey: ["errand", payload.errandId] });
      } else {
        queryClient.invalidateQueries({ queryKey: ["errand"] });
      }
      queryClient.invalidateQueries({ queryKey: ["activity"] });
    });

    socket.on("profile:updated", (payload) => {
      if (payload?.userId) {
        queryClient.invalidateQueries({ queryKey: ["profile", payload.userId] });
      }
    });

    return () => {
      socket.removeAllListeners();
      socket.disconnect();
    };
  }, [user, queryClient]);

  return status;
}
