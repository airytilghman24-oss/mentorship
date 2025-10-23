import { useEffect, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";

export function useWebSocket(onMessage?: (data: any) => void) {
  const { user } = useAuth();
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!user) return;

    // Construct WebSocket URL based on current page URL
    // In production/Replit: wss://domain.replit.dev/ws
    // In local dev: ws://localhost:5000/ws
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const host = window.location.host; // Gets the full host including port
    const wsUrl = `${protocol}//${host}/ws`;

    console.log("Connecting to WebSocket:", wsUrl);

    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log("WebSocket connected successfully");
        // Authenticate the connection
        ws.send(JSON.stringify({
          type: 'auth',
          userId: user.id,
        }));
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log("WebSocket message received:", data);
          onMessage?.(data);
        } catch (error) {
          console.error("Error parsing WebSocket message:", error);
        }
      };

      ws.onerror = (error) => {
        console.error("WebSocket error:", error);
      };

      ws.onclose = () => {
        console.log("WebSocket disconnected");
      };

      return () => {
        if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
          ws.close();
        }
      };
    } catch (error) {
      console.error("Error creating WebSocket:", error);
    }
  }, [user, onMessage]);

  return wsRef;
}
