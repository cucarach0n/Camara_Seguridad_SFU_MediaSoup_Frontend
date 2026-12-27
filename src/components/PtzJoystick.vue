<template>
  <div
    ref="baseEl"
    role="application"
    aria-label="Joystick virtual PTZ"
    :style="{ width: `${size}px`, height: `${size}px` }"
    class="relative rounded-full bg-zinc-900/90 border transition-shadow select-none touch-none flex items-center justify-center shrink-0"
    :class="[
      disabled
        ? 'opacity-50 pointer-events-none border-white/10'
        : isDragging
          ? 'border-purple-400/70 shadow-[0_0_24px_rgba(168,85,247,0.3)] cursor-grabbing'
          : 'border-white/15 hover:border-purple-400/40 shadow-inner cursor-grab',
    ]"
    @pointerdown.prevent="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerEnd"
    @pointercancel="onPointerEnd"
    @lostpointercapture="onPointerEnd"
    @contextmenu.prevent
  >
    <!-- Anillo interior guía (zona muerta / referencia) -->
    <div
      class="absolute rounded-full border border-dashed border-white/10 pointer-events-none"
      :style="{ width: `${Math.round(size * 0.56)}px`, height: `${Math.round(size * 0.56)}px` }"
    ></div>

    <!-- Ejes cruzados sutiles -->
    <div class="absolute inset-x-4 top-1/2 h-px bg-white/5 -translate-y-1/2 pointer-events-none"></div>
    <div class="absolute inset-y-4 left-1/2 w-px bg-white/5 -translate-x-1/2 pointer-events-none"></div>

    <!-- Flechas direccionales SVG (N / S / E / O) -->
    <svg
      class="absolute top-1.5 left-1/2 -translate-x-1/2 w-3.5 h-3.5 pointer-events-none transition-colors"
      :class="activeDir.up ? 'text-purple-300' : 'text-zinc-500'"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 15l7-7 7 7" />
    </svg>

    <svg
      class="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-3.5 h-3.5 pointer-events-none transition-colors"
      :class="activeDir.down ? 'text-purple-300' : 'text-zinc-500'"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7" />
    </svg>

    <svg
      class="absolute left-1.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none transition-colors"
      :class="activeDir.left ? 'text-purple-300' : 'text-zinc-500'"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7" />
    </svg>

    <svg
      class="absolute right-1.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none transition-colors"
      :class="activeDir.right ? 'text-purple-300' : 'text-zinc-500'"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7" />
    </svg>

    <!-- Perilla (Knob) arrastrable -->
    <div
      class="rounded-full pointer-events-none flex items-center justify-center border shadow-lg"
      :class="[
        isDragging
          ? 'bg-gradient-to-br from-purple-400 to-purple-600 border-purple-200/80 shadow-purple-500/40'
          : 'bg-gradient-to-br from-zinc-700 to-zinc-800 border-white/25',
        isDragging ? '' : 'transition-transform duration-150 ease-out',
      ]"
      :style="knobStyle"
    >
      <div
        class="w-2.5 h-2.5 rounded-full transition-colors"
        :class="isDragging ? 'bg-white' : 'bg-purple-300/80'"
      ></div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  size: { type: Number, default: 136 },
  maxSpeed: { type: Number, default: 0.65 },
  disabled: { type: Boolean, default: false },
})

const emit = defineEmits(['move', 'stop'])

// Constantes alineadas con onvif.service.ts (PTZ_WATCHDOG_MS = 2500)
const DEADZONE = 0.15
const THROTTLE_MS = 140
const DELTA_THRESHOLD = 0.08
const KEEPALIVE_MS = 1200

const baseEl = ref(null)
const isDragging = ref(false)
const knobX = ref(0) // desplazamiento visual en px
const knobY = ref(0)
const currentVec = ref({ x: 0, y: 0 })

let activePointerId = null
let isMoving = false
let lastSentAt = 0
let lastSentX = 0
let lastSentY = 0
let trailingTimer = null
let keepAliveTimer = null

const knobDiameter = computed(() => Math.round(props.size * 0.34))
const maxRadius = computed(() => Math.max(20, (props.size - knobDiameter.value) / 2 - 4))

const knobStyle = computed(() => ({
  width: `${knobDiameter.value}px`,
  height: `${knobDiameter.value}px`,
  transform: `translate3d(${knobX.value.toFixed(1)}px, ${knobY.value.toFixed(1)}px, 0)`,
}))

const activeDir = computed(() => ({
  up: currentVec.value.y > 0.12,
  down: currentVec.value.y < -0.12,
  right: currentVec.value.x > 0.12,
  left: currentVec.value.x < -0.12,
}))

function clearTimers() {
  if (trailingTimer) {
    clearTimeout(trailingTimer)
    trailingTimer = null
  }
  if (keepAliveTimer) {
    clearInterval(keepAliveTimer)
    keepAliveTimer = null
  }
}

function round2(v) {
  return Math.round(v * 100) / 100
}

function sendMoveNow(x, y) {
  const rx = round2(Math.max(-1, Math.min(1, x)))
  const ry = round2(Math.max(-1, Math.min(1, y)))
  lastSentAt = Date.now()
  lastSentX = rx
  lastSentY = ry
  isMoving = true
  emit('move', { x: rx, y: ry })
  ensureKeepAlive()
}

function sendStopNow() {
  clearTimers()
  if (isMoving) {
    isMoving = false
    lastSentX = 0
    lastSentY = 0
    emit('stop')
  }
}

function ensureKeepAlive() {
  if (keepAliveTimer) return
  keepAliveTimer = setInterval(() => {
    if (!isDragging.value || !isMoving) {
      clearTimers()
      return
    }
    const now = Date.now()
    if (now - lastSentAt >= KEEPALIVE_MS) {
      const { x, y } = currentVec.value
      if (x !== 0 || y !== 0) {
        sendMoveNow(x, y)
      }
    }
  }, 300)
}

function scheduleVectorDispatch(x, y) {
  currentVec.value = { x, y }

  if (x === 0 && y === 0) {
    sendStopNow()
    return
  }

  const now = Date.now()
  const elapsed = now - lastSentAt
  const deltaEnough =
    Math.abs(x - lastSentX) >= DELTA_THRESHOLD ||
    Math.abs(y - lastSentY) >= DELTA_THRESHOLD

  if (!isMoving) {
    sendMoveNow(x, y)
    return
  }

  if (elapsed >= THROTTLE_MS && deltaEnough) {
    if (trailingTimer) {
      clearTimeout(trailingTimer)
      trailingTimer = null
    }
    sendMoveNow(x, y)
  } else if (!trailingTimer) {
    trailingTimer = setTimeout(() => {
      trailingTimer = null
      if (!isDragging.value) return
      const cur = currentVec.value
      if (cur.x === 0 && cur.y === 0) {
        sendStopNow()
      } else if (
        Math.abs(cur.x - lastSentX) >= DELTA_THRESHOLD ||
        Math.abs(cur.y - lastSentY) >= DELTA_THRESHOLD
      ) {
        sendMoveNow(cur.x, cur.y)
      }
    }, Math.max(20, THROTTLE_MS - elapsed))
  }
}

function updateFromPointer(event) {
  const el = baseEl.value
  if (!el) return

  const rect = el.getBoundingClientRect()
  const cx = rect.left + rect.width / 2
  const cy = rect.top + rect.height / 2
  const rawDx = event.clientX - cx
  const rawDy = event.clientY - cy
  const dist = Math.hypot(rawDx, rawDy)
  const r = maxRadius.value

  const clampedDist = Math.min(dist, r)
  const angle = Math.atan2(rawDy, rawDx)
  knobX.value = Math.cos(angle) * clampedDist
  knobY.value = Math.sin(angle) * clampedDist

  const normMag = clampedDist / r
  if (normMag < DEADZONE) {
    scheduleVectorDispatch(0, 0)
    return
  }

  // Re-escalar suavemente [DEADZONE..1] -> [0.18..1] multiplicado por maxSpeed
  const scaledMag = (0.18 + ((normMag - DEADZONE) / (1 - DEADZONE)) * 0.82) * props.maxSpeed
  const vx = Math.cos(angle) * scaledMag
  // En ONVIF, Y positivo es arriba (inverso al eje Y del DOM)
  const vy = -Math.sin(angle) * scaledMag

  scheduleVectorDispatch(round2(vx), round2(vy))
}

function onPointerDown(event) {
  if (props.disabled) return
  if (event.button !== 0 && event.pointerType === 'mouse') return

  activePointerId = event.pointerId
  isDragging.value = true
  try {
    baseEl.value?.setPointerCapture(event.pointerId)
  } catch {
    // Algunos entornos sintéticos pueden no soportar pointer capture
  }
  updateFromPointer(event)
}

function onPointerMove(event) {
  if (!isDragging.value || event.pointerId !== activePointerId) return
  updateFromPointer(event)
}

function forceStop() {
  if (!isDragging.value && !isMoving) return
  if (activePointerId !== null) {
    try {
      if (baseEl.value?.hasPointerCapture?.(activePointerId)) {
        baseEl.value.releasePointerCapture(activePointerId)
      }
    } catch {
      // ignore
    }
  }
  activePointerId = null
  isDragging.value = false
  knobX.value = 0
  knobY.value = 0
  currentVec.value = { x: 0, y: 0 }
  sendStopNow()
}

function onPointerEnd(event) {
  if (activePointerId !== null && event.pointerId !== activePointerId) return
  forceStop()
}

function onVisibilityChange() {
  if (document.hidden) forceStop()
}

onMounted(() => {
  window.addEventListener('blur', forceStop)
  document.addEventListener('visibilitychange', onVisibilityChange)
})

onUnmounted(() => {
  window.removeEventListener('blur', forceStop)
  document.removeEventListener('visibilitychange', onVisibilityChange)
  forceStop()
})
</script>
