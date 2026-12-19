<template>
  <div class="space-y-6">
    <!-- Barra superior de acciones -->
    <div class="flex flex-wrap items-center justify-between gap-3 bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-2xl p-4">
      <div>
        <h3 class="text-lg font-bold text-white flex items-center gap-2">
          <span class="w-2.5 h-2.5 rounded-full" :class="overallStatusDotClass"></span>
          Monitor de Salud y Continuidad DVR
        </h3>
        <p class="text-xs text-zinc-400">
          Supervisión en vivo de procesos FFmpeg (Make-Before-Break), espacio en disco, cola Google Drive, sincronización Edge y alertas Telegram.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <input
          v-model="auditDate"
          type="date"
          @change="fetchContinuity"
          class="bg-zinc-950/70 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-zinc-200 font-mono outline-none focus:border-teal-500"
          title="Fecha de auditoría de continuidad"
        />
        <button
          type="button"
          @click="sendTestAlert"
          :disabled="sendingTestAlert"
          class="px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 border border-indigo-500/30 transition cursor-pointer disabled:opacity-50"
          :title="overview?.summary?.telegramConfigured ? 'Telegram Bot configurado' : 'Configura TELEGRAM_BOT_TOKEN y TELEGRAM_CHAT_ID en backend/.env'"
        >
          {{ sendingTestAlert ? 'Enviando...' : (overview?.summary?.telegramConfigured ? 'Probar Telegram ✓' : 'Probar Alerta (Telegram OFF)') }}
        </button>
        <button
          type="button"
          @click="refreshAll"
          :disabled="loading"
          class="px-3 py-1.5 rounded-xl text-xs font-semibold bg-teal-500/15 hover:bg-teal-500/25 text-teal-300 border border-teal-500/30 transition cursor-pointer disabled:opacity-50"
        >
          {{ loading ? 'Actualizando...' : 'Actualizar' }}
        </button>
      </div>
    </div>

    <div v-if="feedbackMsg" class="px-4 py-3 rounded-xl text-xs font-medium border" :class="feedbackIsError ? 'bg-red-500/10 border-red-500/30 text-red-300' : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'">
      {{ feedbackMsg }}
    </div>

    <!-- Tarjetas KPI -->
    <div v-if="overview" class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <!-- KPI 1: SLA Global -->
      <div class="bg-zinc-900/50 border border-white/5 rounded-2xl p-4">
        <div class="text-xs text-zinc-400 font-semibold uppercase tracking-wider">SLA Continuidad Hoy</div>
        <div class="mt-2 flex items-baseline justify-between">
          <span class="text-3xl font-black font-mono" :class="slaTextClass(overview.summary.globalSlaPercent)">
            {{ overview.summary.globalSlaPercent.toFixed(2) }}%
          </span>
          <span class="text-xs font-mono px-2 py-0.5 rounded-full border" :class="overview.summary.totalGapsToday === 0 ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20' : 'bg-amber-500/10 text-amber-300 border-amber-500/20'">
            {{ overview.summary.totalGapsToday }} {{ overview.summary.totalGapsToday === 1 ? 'hueco' : 'huecos' }}
          </span>
        </div>
        <div class="mt-2 text-[11px] text-zinc-500">
          Relevos Make-Before-Break completados: <span class="text-zinc-300 font-mono font-bold">{{ overview.summary.makeBeforeBreakRotations }}</span>
        </div>
      </div>

      <!-- KPI 2: Cámaras DVR -->
      <div class="bg-zinc-900/50 border border-white/5 rounded-2xl p-4">
        <div class="text-xs text-zinc-400 font-semibold uppercase tracking-wider">Cámaras DVR Activas</div>
        <div class="mt-2 flex items-baseline justify-between">
          <span class="text-3xl font-black font-mono text-white">
            {{ overview.summary.dvrHealthyCount }}<span class="text-zinc-500 text-xl">/{{ overview.summary.dvrExpectedCount }}</span>
          </span>
          <span class="text-[11px] font-bold px-2 py-0.5 rounded-full" :class="overview.summary.dvrHealthyCount === overview.summary.dvrExpectedCount ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'">
            {{ overview.summary.dvrHealthyCount === overview.summary.dvrExpectedCount ? 'Óptimo' : 'Atención' }}
          </span>
        </div>
        <div class="mt-2 text-[11px] text-zinc-500">
          Modo grabación: <span class="font-mono text-zinc-300 font-bold">Modo {{ overview.recordingMode }}</span>
        </div>
      </div>

      <!-- KPI 3: Espacio en Disco -->
      <div class="bg-zinc-900/50 border border-white/5 rounded-2xl p-4">
        <div class="text-xs text-zinc-400 font-semibold uppercase tracking-wider">Disco Local DVR</div>
        <div class="mt-2 flex items-baseline justify-between">
          <span class="text-3xl font-black font-mono" :class="overview.disk.status === 'CRITICAL' ? 'text-rose-400' : overview.disk.status === 'WARNING' ? 'text-amber-300' : 'text-teal-300'">
            {{ overview.disk.freeGB }} <span class="text-sm font-normal text-zinc-400">GB libres</span>
          </span>
          <span class="text-[11px] font-mono text-zinc-400">{{ overview.disk.usedPercent }}%</span>
        </div>
        <div class="w-full h-1.5 bg-zinc-950 rounded-full overflow-hidden mt-2">
          <div
            class="h-full rounded-full"
            :class="overview.disk.status === 'CRITICAL' ? 'bg-rose-500' : overview.disk.status === 'WARNING' ? 'bg-amber-400' : 'bg-teal-400'"
            :style="{ width: Math.min(100, overview.disk.usedPercent) + '%' }"
          ></div>
        </div>
      </div>

      <!-- KPI 4: Cola Google Drive + Edge -->
      <div class="bg-zinc-900/50 border border-white/5 rounded-2xl p-4">
        <div class="text-xs text-zinc-400 font-semibold uppercase tracking-wider">Respaldo Drive &amp; Edge</div>
        <div class="mt-2 flex items-baseline justify-between">
          <span class="text-3xl font-black font-mono" :class="overview.drive.status === 'WARNING' ? 'text-amber-300' : 'text-indigo-300'">
            {{ overview.drive.pendingCount }} <span class="text-sm font-normal text-zinc-400">pend.</span>
          </span>
          <span class="text-[11px] font-mono text-zinc-400">
            {{ overview.drive.enabled ? (overview.drive.oldestPendingMinutes > 0 ? `máx ${overview.drive.oldestPendingMinutes}m` : 'Al día') : 'Drive OFF' }}
          </span>
        </div>
        <div class="mt-2 text-[11px] text-zinc-500">
          Clips Edge sincronizados: <span class="text-zinc-300 font-mono font-bold">{{ overview.summary.edgeStats?.syncedClipsCount || 0 }}</span>
          <span v-if="overview.summary.edgeStats?.transcodeQueueLength > 0" class="text-cyan-300 ml-1">
            ({{ overview.summary.edgeStats.transcodeQueueLength }} conv. H.264)
          </span>
        </div>
      </div>
    </div>

    <!-- Tabla de estado en vivo por cámara -->
    <div v-if="overview" class="bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-3xl p-5 shadow-2xl overflow-x-auto">
      <h4 class="text-sm font-bold text-zinc-200 mb-3">Estado en Vivo de Cámaras RTSP</h4>
      <table class="w-full text-left border-collapse text-xs">
        <thead>
          <tr class="border-b border-white/10 text-zinc-400 uppercase tracking-wider text-[10px]">
            <th class="py-2.5 px-3">Cámara</th>
            <th class="py-2.5 px-3">Gateway</th>
            <th class="py-2.5 px-3">Estado DVR</th>
            <th class="py-2.5 px-3">Sesión FFmpeg</th>
            <th class="py-2.5 px-3">Escritura en Disco</th>
            <th class="py-2.5 px-3">SLA Hoy</th>
            <th class="py-2.5 px-3 text-right">Acción</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-white/5">
          <tr v-for="cam in overview.cameras" :key="cam.cameraId" class="hover:bg-white/[0.02]">
            <td class="py-3 px-3">
              <div class="font-bold text-zinc-100">{{ cam.nombre }}</div>
              <div class="text-[10px] font-mono text-zinc-500">ID {{ cam.cameraId }} · {{ cam.todayClipsCount }} clips hoy</div>
            </td>
            <td class="py-3 px-3">
              <div class="flex items-center gap-1.5">
                <span class="w-2 h-2 rounded-full" :class="cam.gatewayConnected ? 'bg-emerald-400' : 'bg-rose-500'"></span>
                <span class="font-mono text-zinc-300">{{ cam.gatewayId || '-' }}</span>
              </div>
              <div class="text-[10px] text-zinc-500">{{ cam.cameraOnline ? 'RTSP Online' : 'RTSP Offline' }}</div>
            </td>
            <td class="py-3 px-3">
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold border" :class="stateBadgeClass(cam.recordingState)">
                {{ stateLabel(cam.recordingState) }}
              </span>
            </td>
            <td class="py-3 px-3 font-mono text-zinc-300">
              <template v-if="cam.diagnostic">
                <div>g{{ cam.diagnostic.generation }} · {{ formatUptime(cam.diagnostic.uptimeSec) }}</div>
                <div class="text-[10px] text-zinc-500">
                  RTP idle {{ cam.diagnostic.videoRtpIdleSec ?? '-' }}s · re-anclajes: {{ cam.diagnostic.videoReanchorCount }}
                </div>
              </template>
              <span v-else class="text-zinc-600">-</span>
            </td>
            <td class="py-3 px-3 font-mono text-zinc-300">
              <template v-if="cam.diagnostic">
                <div :class="cam.diagnostic.lastFileGrowthAgoSec > 25 ? 'text-amber-300' : 'text-emerald-300'">
                  hace {{ cam.diagnostic.lastFileGrowthAgoSec }}s
                </div>
                <div class="text-[10px] text-zinc-500">
                  {{ (cam.diagnostic.lastFileSizeBytes / 1024 / 1024).toFixed(1) }} MB
                </div>
              </template>
              <span v-else class="text-zinc-600">-</span>
            </td>
            <td class="py-3 px-3 font-mono">
              <span class="font-bold" :class="slaTextClass(cam.todaySlaPercent)">{{ cam.todaySlaPercent.toFixed(2) }}%</span>
              <div class="text-[10px] text-zinc-500">{{ cam.todayGapsCount }} huecos</div>
            </td>
            <td class="py-3 px-3 text-right">
              <button
                v-if="cam.diagnostic"
                type="button"
                @click="forceRotate(cam.cameraId)"
                :disabled="rotatingCameraId === cam.cameraId"
                class="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 transition cursor-pointer disabled:opacity-50"
                title="Ejecutar relevo solapado Make-Before-Break de prueba sin perder video"
              >
                {{ rotatingCameraId === cam.cameraId ? 'Relevando...' : 'Forzar Relevo' }}
              </button>
              <span v-else class="text-zinc-600">-</span>
            </td>
          </tr>
          <tr v-if="overview.cameras.length === 0">
            <td colspan="7" class="py-8 text-center text-zinc-500">No hay cámaras RTSP registradas.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Auditoría de Huecos para la fecha seleccionada -->
    <div v-if="continuity" class="bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-3xl p-5 shadow-2xl">
      <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h4 class="text-sm font-bold text-zinc-200">
          Auditoría de Continuidad ({{ continuity.fecha }}) · SLA Global:
          <span class="font-mono" :class="slaTextClass(continuity.globalSlaPercent)">{{ continuity.globalSlaPercent.toFixed(2) }}%</span>
        </h4>
        <span class="text-[11px] text-zinc-500">Tolerancia de hueco: &gt; {{ continuity.toleranceSec }}s (solapamientos Make-Before-Break fusionados)</span>
      </div>

      <div v-if="allGaps.length === 0" class="py-4 px-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-medium">
        Sin huecos de grabación detectados para {{ continuity.fecha }}.
      </div>
      <div v-else class="space-y-2 max-h-64 overflow-y-auto pr-1">
        <div
          v-for="(gap, idx) in allGaps"
          :key="idx"
          class="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-zinc-950/60 border border-white/5 text-xs"
        >
          <div class="flex items-center gap-2">
            <span
              class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase"
              :class="gap.severity === 'critical' ? 'bg-rose-500/20 text-rose-300' : gap.severity === 'major' ? 'bg-amber-500/20 text-amber-300' : 'bg-zinc-700 text-zinc-300'"
            >
              {{ gap.severity }}
            </span>
            <span class="font-bold text-zinc-200">{{ gap.cameraName }}</span>
          </div>
          <div class="font-mono text-zinc-300">
            {{ gap.startLabel }} → {{ gap.endLabel }}
            <span class="text-amber-300 font-bold ml-2">({{ formatDuration(gap.durationSec) }})</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { http } from '../api/http'

const props = defineProps({
  active: { type: Boolean, default: false },
})
const emit = defineEmits(['summary-updated'])

const formatLocalToday = () => {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

const loading = ref(false)
const overview = ref(null)
const continuity = ref(null)
const auditDate = ref(formatLocalToday())
const rotatingCameraId = ref(null)
const sendingTestAlert = ref(false)
const feedbackMsg = ref('')
const feedbackIsError = ref(false)
let pollTimer = null

const overallStatusDotClass = computed(() => {
  if (!overview.value) return 'bg-zinc-500'
  const s = overview.value.summary
  if (s.dvrHealthyCount < s.dvrExpectedCount || overview.value.disk.status === 'CRITICAL') return 'bg-rose-500 animate-pulse'
  if (overview.value.disk.status === 'WARNING' || overview.value.drive.status === 'WARNING') return 'bg-amber-400'
  return 'bg-emerald-400'
})

const allGaps = computed(() => {
  if (!continuity.value?.cameras) return []
  const list = []
  for (const cam of continuity.value.cameras) {
    for (const g of cam.gaps || []) {
      list.push({ ...g, cameraId: cam.cameraId, cameraName: cam.nombre })
    }
  }
  return list.sort((a, b) => b.startMs - a.startMs)
})

const slaTextClass = (pct) => {
  if (pct >= 99.5) return 'text-emerald-400'
  if (pct >= 95) return 'text-amber-300'
  return 'text-rose-400'
}

const stateBadgeClass = (st) => {
  switch (st) {
    case 'RECORDING': return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
    case 'ROTATING': return 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
    case 'AUDIO_FALLBACK': return 'bg-amber-500/15 text-amber-300 border-amber-500/30'
    case 'STALLED':
    case 'STOPPED': return 'bg-rose-500/15 text-rose-300 border-rose-500/30'
    default: return 'bg-zinc-800 text-zinc-400 border-zinc-700'
  }
}

const stateLabel = (st) => {
  const map = {
    RECORDING: 'GRABANDO',
    ROTATING: 'RELEVO MBB',
    AUDIO_FALLBACK: 'SOLO VIDEO',
    PAUSED: 'PAUSADO',
    STALLED: 'CONGELADO',
    STOPPED: 'DETENIDO',
    DVR_OFF: 'DVR OFF',
  }
  return map[st] || st
}

const formatUptime = (sec) => {
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  if (h > 0) return `${h}h ${m}m`
  return `${m}m ${sec % 60}s`
}

const formatDuration = (sec) => {
  if (sec >= 3600) return `${Math.floor(sec / 3600)}h ${Math.floor((sec % 3600) / 60)}m`
  if (sec >= 60) return `${Math.floor(sec / 60)}m ${sec % 60}s`
  return `${sec}s`
}

const fetchOverview = async () => {
  try {
    const res = await http.get('/dvr-health/overview')
    overview.value = res.data
    emit('summary-updated', res.data?.summary || null)
  } catch (err) {
    console.error('Error cargando overview DVR:', err)
  }
}

const fetchContinuity = async () => {
  try {
    const res = await http.get('/dvr-health/continuity', { params: { fecha: auditDate.value } })
    continuity.value = res.data
  } catch (err) {
    console.error('Error cargando continuidad DVR:', err)
  }
}

const refreshAll = async () => {
  loading.value = true
  try {
    await Promise.all([fetchOverview(), fetchContinuity()])
  } finally {
    loading.value = false
  }
}

const forceRotate = async (cameraId) => {
  rotatingCameraId.value = cameraId
  feedbackMsg.value = ''
  try {
    const res = await http.post(`/dvr-health/rotate/${cameraId}`)
    feedbackIsError.value = !res.data?.success
    feedbackMsg.value = res.data?.message || 'Relevo ejecutado.'
    await fetchOverview()
  } catch (err) {
    feedbackIsError.value = true
    feedbackMsg.value = err.response?.data?.message || 'No se pudo ejecutar el relevo.'
  } finally {
    rotatingCameraId.value = null
  }
}

const sendTestAlert = async () => {
  sendingTestAlert.value = true
  feedbackMsg.value = ''
  try {
    const res = await http.post('/dvr-health/test-alert')
    feedbackIsError.value = false
    feedbackMsg.value = res.data?.sentTelegram
      ? 'Alerta de prueba enviada por WebSocket, Logs y Telegram Bot.'
      : res.data?.telegramConfigured
        ? 'Alerta enviada a WebSocket y Logs, pero Telegram devolvió error (revisa logs del backend).'
        : 'Alerta enviada a WebSocket y Logs. Para Telegram, configura TELEGRAM_BOT_TOKEN y TELEGRAM_CHAT_ID en backend/.env.'
  } catch (err) {
    feedbackIsError.value = true
    feedbackMsg.value = err.response?.data?.message || 'Error enviando alerta de prueba.'
  } finally {
    sendingTestAlert.value = false
  }
}

const startPolling = () => {
  if (pollTimer) return
  pollTimer = setInterval(() => {
    if (props.active) {
      fetchOverview()
    }
  }, 15000)
}

const stopPolling = () => {
  if (pollTimer) {
    clearInterval(pollTimer)
    pollTimer = null
  }
}

watch(
  () => props.active,
  (isActive) => {
    if (isActive) {
      refreshAll()
      startPolling()
    } else {
      stopPolling()
    }
  },
)

onMounted(() => {
  // Carga inicial ligera para poblar el badge SLA en la pestaña
  fetchOverview()
  if (props.active) {
    fetchContinuity()
    startPolling()
  }
})

onUnmounted(() => {
  stopPolling()
})
</script>
