import { useEffect, useRef, useCallback } from "react"
import { useGeneratorsStore } from "../store/generatorsStore"

export function useGeneratorWebSocket(generatorId) {
  const ws = useRef(null)
  const updateReading = useGeneratorsStore((s) => s.updateLiveReading)
  const reconnectTimer = useRef(null)

  const connect = useCallback(() => {
    const isHttps = window.location.protocol === "https:"
    const proto = isHttps ? "wss" : "ws"
    const host = import.meta.env.VITE_WS_HOST || window.location.hostname
    const isViteDev = window.location.port === "5173"
    const port = import.meta.env.VITE_WS_PORT || (isViteDev ? "8002" : window.location.port)
    const hostPart = port ? `${host}:${port}` : host
    const url = `${proto}://${hostPart}/ws/${generatorId}`

    try {
      ws.current = new WebSocket(url)

      ws.current.onopen = () => {
        if (reconnectTimer.current) clearTimeout(reconnectTimer.current)
      }

      ws.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          updateReading(generatorId, data)
        } catch (e) { console.error("[WS] خطا في تحليل البيانات", e) }
      }

      ws.current.onclose = () => {
        reconnectTimer.current = setTimeout(connect, 5000)
      }

      ws.current.onerror = () => {}
    } catch {
      reconnectTimer.current = setTimeout(connect, 5000)
    }
  }, [generatorId, updateReading])

  useEffect(() => {
    connect()
    return () => {
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current)
      if (ws.current) ws.current.close()
    }
  }, [connect])

  return { readyState: ws.current?.readyState }
}
