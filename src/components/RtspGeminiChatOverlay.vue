<template>
  <div
    @click.stop
    @dblclick.stop
    class="absolute top-3 left-3 bottom-14 z-30 w-[calc(100%-1.5rem)] sm:w-72 md:w-80 max-w-[88%] bg-zinc-950/75 backdrop-blur-md border border-white/15 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
  >
    <!-- Cabecera compacta -->
    <div class="px-3 py-2.5 border-b border-white/10 bg-zinc-900/70 shrink-0 flex flex-col gap-2">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 min-w-0">
          <div class="w-6 h-6 rounded-lg bg-gradient-to-br from-indigo-500 to-teal-400 flex items-center justify-center shrink-0 shadow shadow-indigo-500/20">
            <svg class="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
          </div>
          <div class="min-w-0 leading-tight">
            <div class="flex items-center gap-1.5">
              <span class="text-[11px] font-black uppercase tracking-wider text-indigo-200 truncate">
                Gemini · Personas
              </span>
              <span class="px-1.5 py-0.5 rounded bg-white/10 text-[9px] font-mono font-bold text-zinc-200 shrink-0">
                Hoy · {{ filteredEvents.length }}
              </span>
            </div>
            <p class="text-[9px] text-zinc-400 truncate">{{ cameraName }}</p>
          </div>
        </div>

        <div class="flex items-center gap-1 shrink-0">
          <button
            type="button"
            @click="$emit('refresh')"
            :disabled="loading"
            class="p-1 rounded-lg text-zinc-400 hover:text-teal-300 hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-40"
            title="Actualizar sucesos de hoy"
          >
            <svg class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
          <button
            type="button"
            @click="$emit('close')"
            class="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors text-xs leading-none cursor-pointer"
            title="Cerrar chat de sucesos"
          >
            ✕
          </button>
        </div>
      </div>

      <!-- Fila de controles discretos: switch falsas alarmas + filtro rápido por hora -->
      <div class="flex items-center justify-between gap-2 text-[10px]">
        <label
          class="flex items-center gap-1.5 text-zinc-400 hover:text-zinc-200 cursor-pointer select-none"
          title="Mostrar u ocultar detecciones que Gemini descartó como falsa alarma"
        >
          <button
            type="button"
            role="switch"
            :aria-checked="showFalseAlarms"
            @click="showFalseAlarms = !showFalseAlarms"
            class="w-7 h-3.5 rounded-full relative transition-colors border border-white/15 cursor-pointer shrink-0"
            :class="showFalseAlarms ? 'bg-indigo-500 border-indigo-400' : 'bg-zinc-800'"
          >
            <span
              class="absolute top-0.5 left-0.5 w-2 h-2 rounded-full transition-transform"
              :class="showFalseAlarms ? 'translate-x-3.5 bg-white' : 'translate-x-0 bg-zinc-400'"
            ></span>
          </button>
          <span>
            Falsas<template v-if="falseAlarmCount > 0"> ({{ falseAlarmCount }})</template>
          </span>
        </label>

        <select
          v-if="availableHours.length > 1"
          v-model="selectedHour"
          class="bg-zinc-950/90 border border-white/10 rounded-md px-1.5 py-0.5 text-[10px] font-mono text-zinc-300 focus:outline-none focus:border-indigo-400/60 cursor-pointer"
          title="Filtrar por hora"
        >
          <option value="all">Todas ({{ availableHours.length }}h)</option>
          <option v-for="h in availableHours" :key="h.key" :value="h.key">
            {{ h.label }} ({{ h.count }})
          </option>
        </select>
      </div>

      <!-- Aviso compacto si Gemini está desactivado pero existen eventos previos hoy -->
      <div
        v-if="!geminiEnabled && events.length > 0"
        class="px-2 py-1 rounded-lg bg-amber-500/10 border border-amber-500/25 flex items-center justify-between gap-2 text-[10px] text-amber-200"
      >
        <span class="truncate">Gemini pausado en esta cámara</span>
        <button
          type="button"
          @click="$emit('open-config')"
          class="font-bold text-amber-300 hover:underline shrink-0 cursor-pointer"
        >
          Activar
        </button>
      </div>
    </div>

    <!-- Cuerpo del chat agrupado por hora -->
    <div class="relative flex-1 min-h-0 flex flex-col">
      <div
        ref="scrollContainer"
        @scroll="handleScroll"
        class="flex-1 overflow-y-auto px-2.5 py-2 space-y-3 custom-scrollbar"
      >
        <!-- Estado de carga inicial -->
        <div
          v-if="loading && events.length === 0"
          class="h-full min-h-[120px] flex flex-col items-center justify-center gap-2 text-zinc-400 text-[11px]"
        >
          <svg class="animate-spin w-5 h-5 text-indigo-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <span>Cargando sucesos de hoy...</span>
        </div>

        <!-- Estado de error -->
        <div
          v-else-if="error && events.length === 0"
          class="h-full min-h-[120px] flex flex-col items-center justify-center gap-2 text-center px-3"
        >
          <p class="text-[11px] text-red-300">{{ error }}</p>
          <button
            type="button"
            @click="$emit('refresh')"
            class="px-3 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-[10px] font-bold text-zinc-200 border border-white/10 cursor-pointer"
          >
            Reintentar
          </button>
        </div>

        <!-- Estado vacío cuando no hay sucesos visibles -->
        <div
          v-else-if="groupedByHour.length === 0"
          class="h-full min-h-[120px] flex flex-col items-center justify-center gap-2 text-center px-3 py-4"
        >
          <template v-if="!geminiEnabled && events.length === 0">
            <p class="text-[11px] text-zinc-300 font-semibold">Análisis Gemini desactivado</p>
            <p class="text-[10px] text-zinc-400 leading-relaxed">
              Activa la detección IA y Gemini automático en esta cámara para ver aquí los comentarios de personas por hora.
            </p>
            <button
              type="button"
              @click="$emit('open-config')"
              class="mt-1 px-3 py-1.5 rounded-lg bg-indigo-500/80 hover:bg-indigo-500 text-white text-[10px] font-bold transition-colors cursor-pointer"
            >
              Configurar IA y Gemini
            </button>
          </template>
          <template v-else-if="falseAlarmCount > 0 && !showFalseAlarms">
            <p class="text-[11px] text-zinc-300 font-medium">Sin personas confirmadas hoy</p>
            <p class="text-[10px] text-zinc-400 leading-relaxed">
              Gemini descartó {{ falseAlarmCount }} {{ falseAlarmCount === 1 ? 'falsa alarma' : 'falsas alarmas' }}. Activa el switch <strong class="text-zinc-200">Falsas</strong> arriba para revisarlas.
            </p>
          </template>
          <template v-else>
            <p class="text-[11px] text-zinc-300 font-medium">Sin sucesos de personas hoy</p>
            <p class="text-[10px] text-zinc-400 leading-relaxed">
              Cuando Gemini comente una detección de persona en esta cámara, aparecerá aquí en tiempo real agrupada por hora.
            </p>
          </template>
        </div>

        <!-- Lista de grupos por hora -->
        <template v-else>
          <div v-for="group in groupedByHour" :key="group.hourKey" class="space-y-1.5">
            <!-- Encabezado sticky de franja horaria -->
            <div class="sticky top-0 z-10 flex items-center justify-center py-0.5">
              <span class="px-2.5 py-0.5 rounded-full bg-zinc-900/95 border border-white/10 text-[9px] font-mono font-bold text-teal-300 shadow">
                {{ group.hourRangeLabel }} · {{ group.items.length }} {{ group.items.length === 1 ? 'suceso' : 'sucesos' }}
              </span>
            </div>

            <!-- Burbujas tipo chat (solo texto + nivel de riesgo) -->
            <div
              v-for="item in group.items"
              :key="item.id"
              @click="toggleExpand(item.id)"
              class="rounded-xl px-2.5 py-2 border-l-2 border border-white/10 bg-zinc-900/80 hover:bg-zinc-900/95 transition-colors cursor-pointer"
              :class="[getRiskBorderClass(item.gemini_riesgo, item.gemini_falsa_alarma), item.gemini_falsa_alarma ? 'opacity-75' : '']"
            >
              <div class="flex items-center justify-between gap-1.5 mb-1">
                <div class="flex items-center gap-1.5 flex-wrap min-w-0">
                  <span class="text-[10px] font-mono font-bold text-zinc-300">
                    {{ formatExactTime(item.detectado_en) }}
                  </span>
                  <span
                    v-if="item.gemini_falsa_alarma"
                    class="px-1.5 py-0.5 rounded text-[8px] font-bold uppercase bg-zinc-800 text-zinc-400 border border-white/10"
                  >
                    Falsa alarma
                  </span>
                  <span
                    v-else
                    class="px-1.5 py-0.5 rounded text-[8px] font-black uppercase border"
                    :class="getRiskBadgeClass(item.gemini_riesgo)"
                  >
                    {{ formatRiskLabel(item.gemini_riesgo) }}
                  </span>
                  <span
                    v-if="item.cantidad > 1"
                    class="px-1.5 py-0.5 rounded text-[8px] font-bold bg-teal-500/15 text-teal-300 border border-teal-500/25"
                  >
                    ×{{ item.cantidad }} personas
                  </span>
                </div>

                <span
                  v-if="hasExtraDetails(item)"
                  class="text-[9px] text-zinc-500 shrink-0"
                  :title="expandedIds[item.id] ? 'Ocultar detalle' : 'Ver detalle'"
                >
                  {{ expandedIds[item.id] ? '▲' : '▼' }}
                </span>
              </div>

              <p class="text-[11px] text-zinc-100 leading-snug break-words">
                {{ item.gemini_resumen }}
              </p>

              <!-- Detalle textual expandible (sin imágenes) -->
              <div
                v-if="expandedIds[item.id] && hasExtraDetails(item)"
                class="mt-1.5 pt-1.5 border-t border-white/10 space-y-1.5"
              >
                <p
                  v-if="item.gemini_detalle && item.gemini_detalle !== item.gemini_resumen"
                  class="text-[10px] text-zinc-300 leading-relaxed break-words"
                >
                  {{ item.gemini_detalle }}
                </p>
                <div v-if="item.gemini_etiquetas && item.gemini_etiquetas.length > 0" class="flex flex-wrap gap-1">
                  <span
                    v-for="tag in item.gemini_etiquetas"
                    :key="tag"
                    class="px-1.5 py-0.5 rounded bg-indigo-500/15 border border-indigo-400/25 text-[9px] text-indigo-200"
                  >
                    #{{ tag }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </template>
      </div>

      <!-- Botón flotante para bajar si llegan eventos mientras se lee una hora anterior -->
      <button
        v-if="hasPendingScrollNotice"
        type="button"
        @click="scrollToBottom(true)"
        class="absolute bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full bg-indigo-600/95 hover:bg-indigo-500 text-white text-[10px] font-bold shadow-lg border border-indigo-300/40 flex items-center gap-1 cursor-pointer z-20"
      >
        <span>Nuevo suceso</span>
        <span>↓</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted } from 'vue'

const props = defineProps({
  cameraName: { type: String, default: 'Cámara RTSP' },
  geminiEnabled: { type: Boolean, default: false },
  events: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  error: { type: String, default: '' },
})

defineEmits(['close', 'refresh', 'open-config'])

const showFalseAlarms = ref(false)
const selectedHour = ref('all')
const expandedIds = ref({})
const scrollContainer = ref(null)
const isNearBottom = ref(true)
const hasPendingScrollNotice = ref(false)

function parseDate(raw) {
  const d = raw instanceof Date ? raw : new Date(raw)
  return Number.isNaN(d.getTime()) ? null : d
}

function getHourKey(raw) {
  const d = parseDate(raw)
  if (!d) return '00'
  return String(d.getHours()).padStart(2, '0')
}

function formatExactTime(raw) {
  const d = parseDate(raw)
  if (!d) return '--:--:--'
  return d.toLocaleTimeString('es-PE', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
}

const sortedEvents = computed(() => {
  return [...props.events].sort((a, b) => {
    const ta = parseDate(a.detectado_en)?.getTime() || 0
    const tb = parseDate(b.detectado_en)?.getTime() || 0
    return ta - tb
  })
})

const falseAlarmCount = computed(() => {
  return sortedEvents.value.filter((ev) => Boolean(ev.gemini_falsa_alarma)).length
})

const visibilityFilteredEvents = computed(() => {
  if (showFalseAlarms.value) return sortedEvents.value
  return sortedEvents.value.filter((ev) => !ev.gemini_falsa_alarma)
})

const availableHours = computed(() => {
  const counts = new Map()
  for (const ev of visibilityFilteredEvents.value) {
    const hk = getHourKey(ev.detectado_en)
    counts.set(hk, (counts.get(hk) || 0) + 1)
  }
  return [...counts.entries()]
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([key, count]) => ({
      key,
      label: `${key}:00`,
      count,
    }))
})

watch(availableHours, (hours) => {
  if (selectedHour.value !== 'all' && !hours.some((h) => h.key === selectedHour.value)) {
    selectedHour.value = 'all'
  }
})

const filteredEvents = computed(() => {
  if (selectedHour.value === 'all') return visibilityFilteredEvents.value
  return visibilityFilteredEvents.value.filter((ev) => getHourKey(ev.detectado_en) === selectedHour.value)
})

const groupedByHour = computed(() => {
  const map = new Map()
  for (const ev of filteredEvents.value) {
    const hk = getHourKey(ev.detectado_en)
    if (!map.has(hk)) {
      map.set(hk, [])
    }
    map.get(hk).push(ev)
  }
  return [...map.entries()]
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([hourKey, items]) => ({
      hourKey,
      hourRangeLabel: `${hourKey}:00 – ${hourKey}:59`,
      items,
    }))
})

function toggleExpand(id) {
  expandedIds.value[id] = !expandedIds.value[id]
}

function hasExtraDetails(item) {
  const hasDetail = Boolean(item.gemini_detalle && item.gemini_detalle.trim() && item.gemini_detalle !== item.gemini_resumen)
  const hasTags = Array.isArray(item.gemini_etiquetas) && item.gemini_etiquetas.length > 0
  return hasDetail || hasTags
}

function formatRiskLabel(riesgo) {
  const labels = {
    bajo: 'Riesgo bajo',
    medio: 'Riesgo medio',
    alto: 'Riesgo alto',
    critico: 'Crítico',
  }
  return labels[riesgo] || 'Sin riesgo'
}

function getRiskBadgeClass(riesgo) {
  if (riesgo === 'critico') return 'bg-red-500/25 text-red-200 border-red-500/50'
  if (riesgo === 'alto') return 'bg-orange-500/25 text-orange-200 border-orange-500/45'
  if (riesgo === 'medio') return 'bg-amber-500/20 text-amber-200 border-amber-500/40'
  return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
}

function getRiskBorderClass(riesgo, isFalseAlarm) {
  if (isFalseAlarm) return 'border-l-zinc-500'
  if (riesgo === 'critico') return 'border-l-red-500'
  if (riesgo === 'alto') return 'border-l-orange-400'
  if (riesgo === 'medio') return 'border-l-amber-400'
  return 'border-l-emerald-400'
}

function handleScroll() {
  const el = scrollContainer.value
  if (!el) return
  const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight
  isNearBottom.value = distanceFromBottom < 48
  if (isNearBottom.value) {
    hasPendingScrollNotice.value = false
  }
}

function scrollToBottom(force = false) {
  nextTick(() => {
    const el = scrollContainer.value
    if (!el) return
    if (force || isNearBottom.value) {
      el.scrollTop = el.scrollHeight
      isNearBottom.value = true
      hasPendingScrollNotice.value = false
    } else {
      hasPendingScrollNotice.value = true
    }
  })
}

watch(
  () => filteredEvents.value.length,
  (newLen, oldLen) => {
    if (newLen > (oldLen || 0)) {
      scrollToBottom(oldLen === 0)
    }
  },
)

onMounted(() => {
  scrollToBottom(true)
})
</script>
