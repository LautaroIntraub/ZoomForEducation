"use client"

import { useEffect, useRef, useState } from "react"

export const DEFAULT_MAX_RECONNECTS = 3
const storageKey = (meetingId) => `zoom:reconnects:${meetingId}`

export function readReconnections(meetingId) {
  try {
    const raw = localStorage.getItem(storageKey(meetingId))
    return raw ? Math.max(0, Number.parseInt(raw, 10)) : 0
  } catch {
    return 0
  }
}

export function writeReconnections(meetingId, value) {
  try {
    localStorage.setItem(storageKey(meetingId), String(Math.max(0, value)))
  } catch {}
}

export function resetReconnections(meetingId) {
  try {
    localStorage.removeItem(storageKey(meetingId))
  } catch {}
}

export function useReconnectionLimit({ meetingId, max = DEFAULT_MAX_RECONNECTS, disabled = false }) {
  const [count, setCount] = useState(() => (disabled ? 0 : readReconnections(meetingId)))
  const maxRef = useRef(max)
  maxRef.current = max

  useEffect(() => {
    if (disabled) return

    const onStorage = (e) => {
      if (e.key === storageKey(meetingId)) {
        setCount(readReconnections(meetingId))
      }
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [meetingId, disabled])

  const registerReconnect = () => {
    if (disabled) return 0

    const next = readReconnections(meetingId) + 1
    writeReconnections(meetingId, next)
    setCount(next)
    return next
  }

  const reset = () => {
    resetReconnections(meetingId)
    setCount(0)
  }

  const hasExceeded = disabled ? false : count >= maxRef.current
  const canJoin = !hasExceeded

  return { count, max: maxRef.current, canJoin, hasExceeded, registerReconnect, reset }
}

// --- UI opcional ---
export function ReconnectionBadge({ count, max = DEFAULT_MAX_RECONNECTS }) {
  const pct = Math.min(100, Math.round((count / max) * 100))
  const label = count <= max ? `Reconexiones: ${count}/${max}` : `Límite superado (${count}/${max})`

  return (
    <div style={{ position: "fixed", bottom: 16, right: 16, zIndex: 50 }}>
      <div
        style={{
          borderRadius: 16,
          boxShadow: "0 6px 20px rgba(0,0,0,.2)",
          padding: 12,
          background: "rgba(255,255,255,0.9)",
          minWidth: 220,
          color: "#111",
        }}
      >
        <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Estado de reconexión</div>
        <div style={{ width: "100%", height: 8, borderRadius: 8, background: "#e5e7eb", overflow: "hidden" }}>
          <div style={{ width: `${pct}%`, height: "100%", background: "#111" }} />
        </div>
        <div style={{ fontSize: 12, marginTop: 8 }}>{label}</div>
      </div>
    </div>
  )
}
