import { useEffect, useRef, useCallback } from "react"
import { useGeneratorsStore } from "../store/generatorsStore"

export function useGeneratorWebSocket(generatorId) {
  const ws = useRef(null)
  const updateReading = useGeneratorsStore((s) => s.updateLiveReading)
  const reconnectTimer = useRef(null)

  const connect = useCallback(() => {
    const host = import.meta.env.VITE_WS_HOST || window.location.hostname
    const port = import.meta.env.VITE_WS_PORT || "8002"
    const url  = `ws://${host}:${port}/ws/${generatorId}`

    try {
      ws.current = new WebSocket(url)

      ws.current.onopen = () => {
        console.log(`[WS] متصل بالمولد ${generatorId}`)
        if (reconnectTimer.current) clearTimeout(reconnectTimer.current)
      }

      ws.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          updateReading(generatorId, data)
        } catch (e) { console.error("[WS] خطا في تحليل البيانات", e) }
      }

      ws.current.onclose = () => {
        console.log(`[WS] انقطع الاتصال - اعادة المحاولة بعد 3 ثوان`)
        reconnectTimer.current = setTimeout(connect, 3000)
      }

      ws.current.onerror = (err) => {
        console.warn(`[WS] خطا في الاتصال`, err)
      }
    } catch (e) {
      console.warn("[WS] فشل انشاء الاتصال")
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
