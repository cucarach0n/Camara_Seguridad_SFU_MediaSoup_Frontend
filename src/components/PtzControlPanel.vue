<template>
  <Teleport to="body" :disabled="mode !== 'sheet'">
    <div
      @click.stop
      @dblclick.stop
      @pointerdown.stop
      :class="containerClass"
    >
      <!-- Manija decorativa solo en Bottom Sheet móvil -->
      <div v-if="mode === 'sheet'" class="flex justify-center pb-1 -mt-1">
        <span class="w-10 h-1 rounded-full bg-white/20"></span>
      </div>

      <!-- Cabecera -->
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 min-w-0">
          <span class="w-2 h-2 rounded-full bg-purple-400 shadow-[0_0_8px_rgba(192,132,252,0.8)] shrink-0"></span>
          <div class="min-w-0">
            <span class="text-[11px] font-black uppercase tracking-wider text-purple-300 block leading-tight">
              Control PTZ
            </span>
            <span v-if="cameraName" class="text-[10px] text-zinc-400 truncate block leading-tight">
              {{ cameraName }}
            </span>
          </div>
        </div>

        <div class="flex items-center gap-1 shrink-0">
          <button
            v-if="isFocusActive && mode === 'hud'"
            type="button"
            @click="$emit('close')"
            class="px-2 py-1 rounded-lg bg-purple-500/20 hover:bg-purple-500/35 border border-purple-400/35 text-[10px] font-bold text-purple-200 transition-colors cursor-pointer"
            title="Cerrar PTZ y volver al mosaico"
          >
            Mosaico
          </button>
          <button
            type="button"
            @click="$emit('close')"
            class="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title="Cerrar controles PTZ"
            aria-label="Cerrar controles PTZ"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      <!-- Pestañas Control / Presets -->
      <div class="grid grid-cols-2 gap-1 p-1 rounded-xl bg-zinc-900/90 border border-white/10">
        <button
          type="button"
          @click="activeTab = 'control'"
          class="py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer"
          :class="activeTab === 'control'
            ? 'bg-purple-500/25 text-purple-200 border border-purple-400/40'
            : 'text-zinc-400 hover:text-white border border-transparent'"
        >
          Control
        </button>
        <button
          type="button"
          @click="activeTab = 'presets'"
          class="py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer flex items-center justify-center gap-1"
          :class="activeTab === 'presets'
            ? 'bg-purple-500/25 text-purple-200 border border-purple-400/40'
            : 'text-zinc-400 hover:text-white border border-transparent'"
        >
          <span>Presets</span>
          <span
            v-if="presets.length > 0"
            class="px-1.5 py-0.2 rounded-full bg-white/10 text-[9px] font-mono text-zinc-200"
          >
            {{ presets.length }}
          </span>
        </button>
      </div>

      <!-- Pestaña 1: D-Pad Vectorial (SVG) + Zoom + Selector de Velocidad -->
      <div v-if="activeTab === 'control'" class="flex flex-col gap-3">
        <div class="flex items-center justify-around gap-3">
          <!-- D-Pad Vectorial (SVG) 3x3 con Home en el centro -->
          <div class="grid grid-cols-3 gap-1.5 shrink-0">
            <div></div>
            <button
              type="button"
              @pointerdown.prevent="startHold('up', { x: 0, y: 1, zoom: 0 }, $event)"
              @pointerup="stopHold"
              @pointercancel="stopHold"
              @lostpointercapture="stopHold"
              @contextmenu.prevent
              class="rounded-xl border flex items-center justify-center transition-all cursor-pointer select-none touch-none"
              :class="[
                dpadBtnSizeClass,
                activeAction === 'up'
                  ? 'bg-purple-600 border-purple-300 text-white scale-95 shadow-lg shadow-purple-500/30'
                  : 'bg-zinc-800/90 hover:bg-purple-600/80 border-white/10 text-zinc-100',
              ]"
              title="Mover arriba"
              aria-label="Mover arriba"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 15l7-7 7 7" />
              </svg>
            </button>
            <div></div>

            <button
              type="button"
              @pointerdown.prevent="startHold('left', { x: -1, y: 0, zoom: 0 }, $event)"
              @pointerup="stopHold"
              @pointercancel="stopHold"
              @lostpointercapture="stopHold"
              @contextmenu.prevent
              class="rounded-xl border flex items-center justify-center transition-all cursor-pointer select-none touch-none"
              :class="[
                dpadBtnSizeClass,
                activeAction === 'left'
                  ? 'bg-purple-600 border-purple-300 text-white scale-95 shadow-lg shadow-purple-500/30'
                  : 'bg-zinc-800/90 hover:bg-purple-600/80 border-white/10 text-zinc-100',
              ]"
              title="Mover izquierda"
              aria-label="Mover izquierda"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            <button
              type="button"
              @click="$emit('home')"
              class="rounded-xl bg-zinc-900 hover:bg-teal-600/85 active:bg-teal-600 text-teal-300 hover:text-white border border-teal-500/25 flex items-center justify-center transition-colors cursor-pointer"
              :class="dpadBtnSizeClass"
              title="Ir a posición inicial (Home)"
              aria-label="Ir a posición inicial Home"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </button>

            <button
              type="button"
              @pointerdown.prevent="startHold('right', { x: 1, y: 0, zoom: 0 }, $event)"
              @pointerup="stopHold"
              @pointercancel="stopHold"
              @lostpointercapture="stopHold"
              @contextmenu.prevent
              class="rounded-xl border flex items-center justify-center transition-all cursor-pointer select-none touch-none"
              :class="[
                dpadBtnSizeClass,
                activeAction === 'right'
                  ? 'bg-purple-600 border-purple-300 text-white scale-95 shadow-lg shadow-purple-500/30'
                  : 'bg-zinc-800/90 hover:bg-purple-600/80 border-white/10 text-zinc-100',
              ]"
              title="Mover derecha"
              aria-label="Mover derecha"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7" />
              </svg>
            </button>

            <div></div>
            <button
              type="button"
              @pointerdown.prevent="startHold('down', { x: 0, y: -1, zoom: 0 }, $event)"
              @pointerup="stopHold"
              @pointercancel="stopHold"
              @lostpointercapture="stopHold"
              @contextmenu.prevent
              class="rounded-xl border flex items-center justify-center transition-all cursor-pointer select-none touch-none"
              :class="[
                dpadBtnSizeClass,
                activeAction === 'down'
                  ? 'bg-purple-600 border-purple-300 text-white scale-95 shadow-lg shadow-purple-500/30'
                  : 'bg-zinc-800/90 hover:bg-purple-600/80 border-white/10 text-zinc-100',
              ]"
              title="Mover abajo"
              aria-label="Mover abajo"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            <div></div>
          </div>

          <!-- Columna de Zoom óptico -->
          <div class="flex flex-col gap-2 flex-1 max-w-[116px]">
            <button
              type="button"
              @pointerdown.prevent="startHold('zoomIn', { x: 0, y: 0, zoom: 1 }, $event)"
              @pointerup="stopHold"
              @pointercancel="stopHold"
              @lostpointercapture="stopHold"
              @contextmenu.prevent
              class="w-full rounded-xl border font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer select-none touch-none"
              :class="[
                mode === 'sheet' ? 'min-h-[48px]' : 'min-h-[40px]',
                activeAction === 'zoomIn'
                  ? 'bg-purple-600 border-purple-300 text-white scale-95'
                  : 'bg-zinc-800/90 hover:bg-purple-600/80 border-white/10 text-zinc-100',
              ]"
              title="Acercar (Zoom óptico +)"
            >
              <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
              </svg>
              <span>Zoom +</span>
            </button>

            <button
              type="button"
              @pointerdown.prevent="startHold('zoomOut', { x: 0, y: 0, zoom: -1 }, $event)"
              @pointerup="stopHold"
              @pointercancel="stopHold"
              @lostpointercapture="stopHold"
              @contextmenu.prevent
              class="w-full rounded-xl border font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer select-none touch-none"
              :class="[
                mode === 'sheet' ? 'min-h-[48px]' : 'min-h-[40px]',
                activeAction === 'zoomOut'
                  ? 'bg-purple-600 border-purple-300 text-white scale-95'
                  : 'bg-zinc-800/90 hover:bg-purple-600/80 border-white/10 text-zinc-100',
              ]"
              title="Alejar (Zoom óptico -)"
            >
              <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM13 10H7" />
              </svg>
              <span>Zoom -</span>
            </button>
          </div>
        </div>

        <!-- Selector de velocidad PTZ -->
        <div class="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
          <span class="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Velocidad</span>
          <div class="flex gap-1 bg-zinc-900/90 p-0.5 rounded-lg border border-white/10">
            <button
              v-for="opt in speedOptions"
              :key="opt.key"
              type="button"
              @click="speedKey = opt.key"
              class="px-2 py-1 rounded-md text-[10px] font-bold transition-colors cursor-pointer"
              :class="speedKey === opt.key
                ? 'bg-purple-500 text-white'
                : 'text-zinc-400 hover:text-white'"
            >
              {{ opt.label }}
            </button>
          </div>
        </div>
      </div>

      <!-- Pestaña 2: Presets -->
      <div v-else class="flex flex-col gap-2.5">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-semibold text-zinc-400">Posiciones guardadas</span>
          <button
            type="button"
            @click="$emit('refresh-presets')"
            class="flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-teal-400 hover:bg-white/5 transition-colors cursor-pointer"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>Actualizar</span>
          </button>
        </div>

        <div
          v-if="presets.length > 0"
          class="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto custom-scrollbar pr-0.5"
        >
          <div
            v-for="p in presets"
            :key="p.token"
            class="flex items-center bg-zinc-800/90 border border-white/10 rounded-lg overflow-hidden"
          >
            <button
              type="button"
              @click="$emit('goto-preset', p.token)"
              class="px-2.5 text-xs font-medium text-zinc-100 hover:bg-teal-500/20 hover:text-teal-300 transition-colors cursor-pointer"
              :class="mode === 'sheet' ? 'min-h-[38px]' : 'py-1.5'"
            >
              {{ p.name }}
            </button>
            <button
              type="button"
              @click="$emit('remove-preset', p.token)"
              class="px-2 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
              :class="mode === 'sheet' ? 'min-h-[38px]' : 'py-1.5'"
              title="Eliminar preset"
              aria-label="Eliminar preset"
            >
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
        <p v-else class="text-[11px] text-zinc-500 text-center py-4 bg-zinc-900/50 rounded-xl border border-dashed border-white/10">
          Sin presets guardados en esta cámara.
        </p>

        <!-- Guardar posición actual -->
        <div class="flex gap-1.5 pt-1 border-t border-white/10">
          <input
            v-model="draftPresetName"
            type="text"
            placeholder="Nombre del nuevo preset..."
            class="flex-1 min-w-0 bg-zinc-900 border border-white/10 rounded-xl px-3 py-2 text-base sm:text-xs text-white placeholder-zinc-500 outline-none focus:border-purple-400"
            @keyup.enter="submitPreset"
          />
          <button
            type="button"
            @click="submitPreset"
            :disabled="!draftPresetName.trim()"
            class="px-3.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white text-xs font-bold transition-colors cursor-pointer shrink-0 flex items-center justify-center"
            :class="mode === 'sheet' ? 'min-h-[44px]' : 'min-h-[36px]'"
            title="Guardar posición actual como preset"
          >
            Guardar
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  cameraId: { type: [String, Number], required: true },
  cameraName: { type: String, default: '' },
  presets: { type: Array, default: () => [] },
  mode: { type: String, default: 'hud' }, // 'hud' | 'sheet'
  isFocusActive: { type: Boolean, default: false },
})

const emit = defineEmits([
  'close',
  'move',
  'stop',
  'home',
  'refresh-presets',
  'goto-preset',
  'create-preset',
  'remove-preset',
])

const activeTab = ref('control')
const draftPresetName = ref('')
const speedKey = ref('normal')
const activeAction = ref(null)

const speedOptions = [
  { key: 'slow', label: 'Fino', value: 0.35 },
  { key: 'normal', label: 'Normal', value: 0.65 },
  { key: 'fast', label: 'Rápido', value: 1.0 },
]

const speedValue = computed(() => {
  return speedOptions.find((o) => o.key === speedKey.value)?.value ?? 0.65
})

const dpadBtnSizeClass = computed(() => (props.mode === 'sheet' ? 'w-12 h-12' : 'w-10 h-10'))

const containerClass = computed(() => {
  if (props.mode === 'sheet') {
    return 'fixed inset-x-0 bottom-0 z-[70] bg-zinc-950/95 backdrop-blur-xl border-t border-white/15 rounded-t-3xl px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-[0_-10px_40px_rgba(0,0,0,0.8)] max-h-[55dvh] overflow-y-auto flex flex-col gap-3'
  }
  return 'absolute bottom-16 right-3 sm:right-4 z-30 w-72 max-w-[calc(100%-1.5rem)] max-h-[calc(100%-5.25rem)] overflow-y-auto custom-scrollbar bg-zinc-950/75 hover:bg-zinc-950/90 backdrop-blur-md border border-white/15 rounded-2xl p-3 shadow-2xl flex flex-col gap-2.5 transition-colors'
})

// Keep-alive alineado con PTZ_WATCHDOG_MS = 2500 en onvif.service.ts
const KEEPALIVE_MS = 1200
let holdKeepAlive = null
let holdPointerEl = null
let holdPointerId = null

function round2(v) {
  return Math.round(v * 100) / 100
}

function startHold(action, unitVector, event) {
  if (event.button !== 0 && event.pointerType === 'mouse') return
  stopHold()

  const speed = speedValue.value
  const scaled = {
    x: round2((unitVector.x || 0) * speed),
    y: round2((unitVector.y || 0) * speed),
    zoom: round2((unitVector.zoom || 0) * speed),
  }

  activeAction.value = action
  holdPointerEl = event.currentTarget
  holdPointerId = event.pointerId
  try {
    holdPointerEl?.setPointerCapture?.(holdPointerId)
  } catch {
    // ignore
  }

  emit('move', scaled)
  holdKeepAlive = setInterval(() => {
    if (!activeAction.value) return
    emit('move', scaled)
  }, KEEPALIVE_MS)
}

function stopHold() {
  if (holdKeepAlive) {
    clearInterval(holdKeepAlive)
    holdKeepAlive = null
  }
  if (holdPointerEl && holdPointerId !== null) {
    try {
      if (holdPointerEl.hasPointerCapture?.(holdPointerId)) {
        holdPointerEl.releasePointerCapture(holdPointerId)
      }
    } catch {
      // ignore
    }
  }
  holdPointerEl = null
  holdPointerId = null
  if (activeAction.value !== null) {
    activeAction.value = null
    emit('stop')
  }
}

function onVisibilityChange() {
  if (document.hidden) stopHold()
}

function submitPreset() {
  const trimmed = draftPresetName.value.trim()
  if (!trimmed) return
  emit('create-preset', trimmed)
  draftPresetName.value = ''
}

onMounted(() => {
  window.addEventListener('blur', stopHold)
  document.addEventListener('visibilitychange', onVisibilityChange)
})

onUnmounted(() => {
  window.removeEventListener('blur', stopHold)
  document.removeEventListener('visibilitychange', onVisibilityChange)
  stopHold()
})
</script>
