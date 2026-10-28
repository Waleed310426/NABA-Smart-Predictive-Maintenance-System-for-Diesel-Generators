"""WebSocket Manager - بث البيانات اللحظية للوحة التحكم"""
from fastapi import WebSocket
from typing import Dict, List
import json


class WebSocketManager:
    def __init__(self):
        # generator_id -> list of connected clients
        self.active_connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, generator_id: str):
        await websocket.accept()
        if generator_id not in self.active_connections:
            self.active_connections[generator_id] = []
        self.active_connections[generator_id].append(websocket)
        print(f"[WS] اتصال جديد للمولد {generator_id} - اجمالي: {len(self.active_connections[generator_id])}")

    def disconnect(self, websocket: WebSocket, generator_id: str):
        if generator_id in self.active_connections:
            self.active_connections[generator_id].remove(websocket)

    async def broadcast(self, generator_id: str, data):
        """ارسال البيانات لكل المتصلين بهذا المولد"""
        if generator_id not in self.active_connections:
            return
        message = json.dumps(data, default=str)
        dead_connections = []
        for ws in self.active_connections[generator_id]:
            try:
                await ws.send_text(message)
            except Exception:
                dead_connections.append(ws)
        for ws in dead_connections:
            self.active_connections[generator_id].remove(ws)

    async def broadcast_alert(self, alert_data: dict):
        """ارسال تنبيه لكل المتصلين (كل المولدات)"""
        for generator_id, connections in self.active_connections.items():
            for ws in connections:
                try:
                    await ws.send_text(json.dumps({"type": "alert", **alert_data}, default=str))
                except Exception:
                    pass

    @property
    def total_connections(self) -> int:
        return sum(len(c) for c in self.active_connections.values())


ws_manager = WebSocketManager()
