<template>
  <div class="flex flex-col gap-6">
    <!-- Cabecera del Monitor + Controles -->
    <div class="bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-3xl p-6 xl:p-8 shadow-2xl">
      <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div class="flex items-center gap-3">
          <div class="p-2.5 bg-gradient-to-br from-teal-500 to-indigo-600 rounded-xl shadow-lg shadow-teal-500/20">
            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <div>
            <div class="flex items-center gap-2.5 flex-wrap">
              <h3 class="text-xl font-bold text-white">Postprocesamiento IA (Colab · Qwen2.5-VL-3B)</h3>
              <span
                v-if="stats"
                class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border"
                :class="stats.enProceso > 0
                  ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
                  : 'bg-zinc-800/80 text-zinc-400 border-white/10'"
              >
                <span class="relative flex h-2 w-2">
                  <span v-if="stats.enProceso > 0" class="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                  <span class="relative inline-flex rounded-full h-2 w-2" :class="stats.enProceso > 0 ? 'bg-cyan-400' : 'bg-zinc-500'"></span>
                </span>
                {{ stats.enProceso > 0 ? `Worker activo (${stats.enProceso})` : 'En espera de Colab' }}
              </span>
            </div>
            <p class="text-xs text-zinc-500 mt-0.5">
              Pipeline <span class="font-mono text-zinc-400">{{ stats?.pipeline || 'qwen25vl_3b' }}</span>
              <span v-if="lastUpdatedAt"> · Actualizado {{ lastUpdatedAt }}</span>
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <!-- Auto-refresh toggle -->
          <button
            type="button"
            @click="autoRefresh = !autoRefresh"
            class="px-3 py-2 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center gap-1.5"
            :class="autoRefresh
              ? 'bg-teal-500/15 text-teal-300 border-teal-500/30 hover:bg-teal-500/25'
              : 'bg-zinc-900 text-zinc-400 border-white/10 hover:text-zinc-200'"
            title="Alternar actualización automática"
          >
            <span class="w-1.5 h-1.5 rounded-full" :class="autoRefresh ? 'bg-teal-400 animate-pulse' : 'bg-zinc-600'"></span>
            Auto {{ stats?.enProceso > 0 ? '10s' : '30s' }}
          </button>

          <!-- Re-encolar errores globales -->
          <button
            v-if="stats && stats.errores > 0"
            type="button"
            :disabled="requeueing"
            @click="requeueErrors({ soloErrores: true })"
            class="px-3 py-2 rounded-xl text-xs font-bold bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 transition cursor-pointer disabled:opacity-50"
          >
            {{ requeueing ? 'Re-encolando...' : `Reintentar errores (${stats.errores})` }}
          </button>

          <!-- Actualizar manual -->
          <button
            type="button"
            :disabled="loading"
            @click="fetchStats"
            class="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-500/15 text-indigo-300 hover:bg-indigo-500 hover:text-white rounded-xl transition-all border border-indigo-500/30 hover:border-transparent text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <svg class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Actualizar
          </button>
        </div>
      </div>

      <!-- Error de carga -->
      <div v-if="error" class="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-sm mb-4">
        {{ error }}
      </div>

      <!-- Estado inicial cargando -->
      <div v-if="!stats && loading" class="py-12 flex justify-center">
        <svg class="animate-spin h-8 w-8 text-teal-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      </div>

      <template v-else-if="stats">
        <!-- Hero de Progreso Global -->
        <div class="bg-zinc-950/60 border border-white/5 rounded-2xl p-5 mb-6">
          <div class="flex flex-wrap items-end justify-between gap-4 mb-3">
            <div>
              <span class="text-xs font-bold uppercase tracking-wider text-zinc-400 block mb-1">Progreso Total de Videos en Drive</span>
              <div class="flex items-baseline gap-3 flex-wrap">
                <span class="text-4xl sm:text-5xl font-black font-mono text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
                  {{ stats.porcentajeCompletado.toFixed(1) }}%
                </span>
                <span class="text-sm text-zinc-300 font-medium">
                  <strong class="text-white font-mono">{{ stats.completados }}</strong> de
                  <strong class="text-white font-mono">{{ stats.totalElegibles }}</strong> clips completados
                </span>
              </div>
            </div>

            <div class="text-right">
              <div class="text-sm font-bold text-amber-300 font-mono">
                {{ stats.pendientesPorProcesar }} pendientes ({{ stats.porcentajePendiente.toFixed(1) }}%)
              </div>
              <div class="text-xs text-zinc-500 mt-0.5">
                <template v-if="stats.etaSegundos > 0">
                  ETA aprox. <span class="text-zinc-300 font-mono font-semibold">{{ formatDurationSec(stats.etaSegundos) }}</span>
                  <span v-if="stats.avgDuracionMs"> ({{ Math.round(stats.avgDuracionMs / 1000) }}s/clip)</span>
                </template>
                <template v-else-if="stats.pendientesPorProcesar === 0 && stats.totalElegibles > 0">
                  Todo el archivo en Drive está al día
                </template>
                <template v-else>
                  Sin estimación de tiempo aún
                </template>
              </div>
            </div>
          </div>

          <!-- Barra de Progreso Segmentada -->
          <div class="w-full h-3.5 rounded-full bg-zinc-900 border border-white/10 overflow-hidden flex">
            <div
              v-if="barPercents.completados > 0"
              class="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
              :style="{ width: barPercents.completados + '%' }"
              :title="`Completados: ${stats.completados} (${barPercents.completados.toFixed(1)}%)`"
            ></div>
            <div
              v-if="barPercents.enProceso > 0"
              class="h-full bg-cyan-400 animate-pulse transition-all duration-500"
              :style="{ width: barPercents.enProceso + '%' }"
              :title="`En proceso: ${stats.enProceso}`"
            ></div>
            <div
              v-if="barPercents.pendientes > 0"
              class="h-full bg-amber-500/60 transition-all duration-500"
              :style="{ width: barPercents.pendientes + '%' }"
              :title="`Pendientes: ${stats.pendientesPorProcesar} (${barPercents.pendientes.toFixed(1)}%)`"
            ></div>
            <div
              v-if="barPercents.errores > 0"
              class="h-full bg-rose-500 transition-all duration-500"
              :style="{ width: barPercents.errores + '%' }"
              :title="`Errores: ${stats.errores}`"
            ></div>
          </div>

          <!-- Leyenda + Nota Drive -->
          <div class="mt-3 flex flex-wrap items-center justify-between gap-3 text-[11px] text-zinc-400">
            <div class="flex flex-wrap items-center gap-4">
              <span class="flex items-center gap-1.5">
                <span class="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                Completados: <strong class="text-zinc-200 font-mono">{{ stats.completados }}</strong>
              </span>
              <span class="flex items-center gap-1.5">
                <span class="w-2.5 h-2.5 rounded-full bg-cyan-400"></span>
                En proceso: <strong class="text-zinc-200 font-mono">{{ stats.enProceso }}</strong>
              </span>
              <span class="flex items-center gap-1.5">
                <span class="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
                Pendientes: <strong class="text-zinc-200 font-mono">{{ stats.pendientesPorProcesar }}</strong>
              </span>
              <span class="flex items-center gap-1.5">
                <span class="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                Errores: <strong class="text-zinc-200 font-mono">{{ stats.errores }}</strong>
              </span>
            </div>
            <span v-if="stats.sinSubirDrive > 0" class="text-zinc-500 font-mono">
              + {{ stats.sinSubirDrive }} clip(s) recientes aún pendientes de subir a Drive
            </span>
          </div>
        </div>

        <!-- 4 Tarjetas KPI -->
        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
          <div class="bg-zinc-950/50 border border-white/5 rounded-2xl p-4">
            <span class="text-[11px] uppercase tracking-wider font-bold text-emerald-400 block">Completados</span>
            <div class="text-2xl font-black font-mono text-white mt-1">{{ stats.completados }}</div>
            <span class="text-xs text-zinc-500 block mt-1">
              {{ stats.avgDuracionMs ? `Promedio: ${Math.round(stats.avgDuracionMs / 1000)}s / clip` : 'Sin métricas de velocidad' }}
            </span>
          </div>

          <div class="bg-zinc-950/50 border border-white/5 rounded-2xl p-4">
            <span class="text-[11px] uppercase tracking-wider font-bold text-amber-400 block">Pendientes</span>
            <div class="text-2xl font-black font-mono text-white mt-1">{{ stats.pendientesPorProcesar }}</div>
            <span class="text-xs text-zinc-500 block mt-1">
              {{ stats.etaSegundos > 0 ? `Tiempo est.: ~${formatDurationSec(stats.etaSegundos)}` : `${stats.porcentajePendiente.toFixed(1)}% del archivo Drive` }}
            </span>
          </div>

          <div class="bg-zinc-950/50 border border-white/5 rounded-2xl p-4">
            <span class="text-[11px] uppercase tracking-wider font-bold text-indigo-400 block">Detecciones IA (Colab)</span>
            <div class="text-2xl font-black font-mono text-white mt-1">
              +{{ stats.deteccionesCreadas }}
              <span class="text-sm font-semibold text-teal-400 ml-1">/ {{ stats.deteccionesFusionadas }} fus.</span>
            </div>
            <span class="text-xs text-zinc-500 block mt-1">Nuevas creadas y fusionadas (merge)</span>
          </div>

          <div class="bg-zinc-950/50 border border-white/5 rounded-2xl p-4">
            <span class="text-[11px] uppercase tracking-wider font-bold text-rose-400 block">Errores / Reintentos</span>
            <div class="text-2xl font-black font-mono text-white mt-1">{{ stats.errores }}</div>
            <span class="text-xs text-zinc-500 block mt-1">
              {{ stats.errores > 0 ? 'Usa "Reintentar errores" para re-encolar' : 'Sin errores registrados' }}
            </span>
          </div>
        </div>

        <!-- Banner de Worker en Vivo -->
        <div
          v-if="stats.activos && stats.activos.length > 0"
          class="bg-cyan-500/10 border border-cyan-500/30 rounded-2xl p-4 space-y-3"
        >
          <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
            <span class="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
            Procesando ahora en Colab
          </div>
          <div
            v-for="act in stats.activos"
            :key="act.jobId"
            class="bg-zinc-950/70 border border-cyan-500/20 rounded-xl p-3 flex flex-col gap-2"
          >
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="font-mono font-bold text-cyan-300">Grabación #{{ act.grabacionId }}</span>
                <span class="text-white font-semibold">{{ act.camaraNombre }}</span>
                <span v-if="act.creadoEn" class="text-zinc-400 font-mono">{{ formatDateTime(act.creadoEn) }}</span>
              </div>
              <div class="flex items-center gap-3 font-mono text-[11px] text-zinc-400">
                <span>Worker: <strong class="text-zinc-200">{{ act.workerId }}</strong></span>
                <span class="text-cyan-300 font-bold">{{ act.progresoPct }}%</span>
              </div>
            </div>
            <div class="w-full h-1.5 rounded-full bg-zinc-900 overflow-hidden">
              <div
                class="h-full bg-gradient-to-r from-cyan-500 to-teal-400 transition-all duration-500"
                :style="{ width: Math.max(5, act.progresoPct) + '%' }"
              ></div>
            </div>
          </div>
        </div>
      </template>
    </div>

    <!-- Sección Inferior: Desglose por Día/Cámara + Últimos Clips -->
    <div v-if="stats" class="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <!-- Desglose por Día o Cámara -->
      <div class="lg:col-span-5 bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-3xl p-6 shadow-2xl flex flex-col">
        <div class="flex items-center justify-between gap-2 mb-4">
          <h4 class="text-base font-bold text-white">Avance Detallado</h4>
          <div class="flex bg-zinc-950/80 border border-white/10 rounded-xl p-0.5 text-xs">
            <button
              type="button"
              @click="breakdownTab = 'dia'"
              class="px-3 py-1 rounded-lg font-semibold transition cursor-pointer"
              :class="breakdownTab === 'dia' ? 'bg-teal-500/20 text-teal-300' : 'text-zinc-400 hover:text-zinc-200'"
            >
              Por Día
            </button>
            <button
              type="button"
              @click="breakdownTab = 'camara'"
              class="px-3 py-1 rounded-lg font-semibold transition cursor-pointer"
              :class="breakdownTab === 'camara' ? 'bg-teal-500/20 text-teal-300' : 'text-zinc-400 hover:text-zinc-200'"
            >
              Por Cámara
            </button>
          </div>
        </div>

        <!-- Lista Por Día -->
        <div v-if="breakdownTab === 'dia'" class="space-y-2.5 overflow-y-auto max-h-[420px] pr-1 custom-scrollbar">
          <div
            v-for="d in stats.porDia"
            :key="d.fecha"
            class="bg-zinc-950/50 border border-white/5 rounded-xl p-3"
          >
            <div class="flex items-center justify-between gap-2 text-xs mb-1.5">
              <div class="flex items-center gap-2">
                <span class="font-mono font-bold text-zinc-200">{{ formatShortDate(d.fecha) }}</span>
                <span v-if="d.enProceso > 0" class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300">En curso</span>
                <span v-if="d.errores > 0" class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300">{{ d.errores }} err</span>
              </div>
              <div class="flex items-center gap-2 font-mono">
                <span class="text-zinc-400">{{ d.completados }}/{{ d.total }}</span>
                <span class="font-bold" :class="d.porcentaje >= 100 ? 'text-emerald-400' : 'text-teal-300'">{{ d.porcentaje.toFixed(0) }}%</span>
              </div>
            </div>
            <div class="w-full h-1.5 rounded-full bg-zinc-900 overflow-hidden">
              <div
                class="h-full rounded-full transition-all duration-500"
                :class="d.porcentaje >= 100 ? 'bg-emerald-500' : 'bg-gradient-to-r from-teal-500 to-cyan-400'"
                :style="{ width: Math.min(100, d.porcentaje) + '%' }"
              ></div>
            </div>
            <div class="flex items-center justify-between mt-1.5 text-[10px] text-zinc-500">
              <span>Pendientes: <strong class="text-amber-300/90 font-mono">{{ d.pendientes }}</strong></span>
              <button
                v-if="d.errores > 0"
                type="button"
                @click="requeueErrors({ fecha: d.fecha, soloErrores: true })"
                class="text-rose-300 hover:text-rose-200 underline cursor-pointer"
              >
                Reintentar errores del día
              </button>
            </div>
          </div>
          <p v-if="!stats.porDia || stats.porDia.length === 0" class="text-sm text-zinc-500 text-center py-8">
            No hay grabaciones en Drive todavía.
          </p>
        </div>

        <!-- Lista Por Cámara -->
        <div v-else class="space-y-2.5 overflow-y-auto max-h-[420px] pr-1 custom-scrollbar">
          <div
            v-for="cam in stats.porCamara"
            :key="String(cam.transmisionId) + cam.nombre"
            class="bg-zinc-950/50 border border-white/5 rounded-xl p-3"
          >
            <div class="flex items-center justify-between gap-2 text-xs mb-1.5">
              <span class="font-semibold text-zinc-200 truncate">{{ cam.nombre }}</span>
              <div class="flex items-center gap-2 font-mono shrink-0">
                <span class="text-zinc-400">{{ cam.completados }}/{{ cam.total }}</span>
                <span class="font-bold" :class="cam.porcentaje >= 100 ? 'text-emerald-400' : 'text-teal-300'">{{ cam.porcentaje.toFixed(0) }}%</span>
              </div>
            </div>
            <div class="w-full h-1.5 rounded-full bg-zinc-900 overflow-hidden">
              <div
                class="h-full rounded-full transition-all duration-500"
                :class="cam.porcentaje >= 100 ? 'bg-emerald-500' : 'bg-gradient-to-r from-indigo-500 to-teal-400'"
                :style="{ width: Math.min(100, cam.porcentaje) + '%' }"
              ></div>
            </div>
            <div class="flex items-center justify-between mt-1.5 text-[10px] text-zinc-500">
              <span>Pendientes: <strong class="text-amber-300/90 font-mono">{{ cam.pendientes }}</strong></span>
              <span v-if="cam.transmisionId" class="font-mono text-zinc-600">ID: {{ cam.transmisionId }}</span>
            </div>
          </div>
          <p v-if="!stats.porCamara || stats.porCamara.length === 0" class="text-sm text-zinc-500 text-center py-8">
            No hay cámaras con grabaciones en Drive.
          </p>
        </div>
      </div>

      <!-- Últimos Jobs Procesados / Errores -->
      <div class="lg:col-span-7 bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-3xl p-6 shadow-2xl flex flex-col">
        <div class="flex items-center justify-between gap-2 mb-4">
          <h4 class="text-base font-bold text-white">Actividad Reciente de Colab</h4>
          <span class="text-xs text-zinc-500">Últimos {{ stats.recientes?.length || 0 }} clips</span>
        </div>

        <div class="space-y-2.5 overflow-y-auto max-h-[420px] pr-1 custom-scrollbar">
          <div
            v-for="item in stats.recientes"
            :key="item.jobId"
            class="bg-zinc-950/50 border border-white/5 hover:border-white/10 rounded-xl p-3.5 transition-colors"
          >
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2 min-w-0">
                <span
                  class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase border shrink-0"
                  :class="estadoBadgeClass(item.estado)"
                >
                  {{ item.estado }}
                </span>
                <span class="text-xs font-bold text-white truncate">{{ item.camaraNombre }}</span>
                <span class="text-[11px] font-mono text-zinc-500 shrink-0">#{{ item.grabacionId }}</span>
              </div>

              <div class="flex items-center gap-2 shrink-0">
                <span v-if="item.duracionMs" class="text-[11px] font-mono text-zinc-400">
                  {{ Math.round(item.duracionMs / 1000) }}s
                </span>
                <span v-if="item.estado === 'completado'" class="text-[11px] font-mono text-teal-400">
                  +{{ item.deteccionesCreadas }} / {{ item.deteccionesFusionadas }} fus.
                </span>
                <button
                  type="button"
                  @click="openRecording(item.grabacionId)"
                  class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-teal-500/15 hover:bg-teal-500/30 text-teal-300 border border-teal-500/30 transition cursor-pointer"
                >
                  Ver clip
                </button>
                <button
                  v-if="item.estado === 'error'"
                  type="button"
                  @click="requeueErrors({ grabacionId: item.grabacionId })"
                  class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 transition cursor-pointer"
                >
                  Reintentar
                </button>
              </div>
            </div>

            <div class="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-zinc-500 font-mono">
              <span v-if="item.creadoEn">Clip: {{ formatDateTime(item.creadoEn) }}</span>
              <span v-if="item.finalizadoEn">Fin: {{ formatDateTime(item.finalizadoEn) }}</span>
              <span v-if="item.workerId">{{ item.workerId }}</span>
            </div>

            <p v-if="item.resumenClip" class="mt-2 text-xs text-zinc-300 leading-relaxed bg-zinc-900/60 border border-white/5 rounded-lg px-3 py-2">
              <span class="text-indigo-300 font-semibold">Qwen:</span> {{ item.resumenClip }}
            </p>
            <p v-if="item.errorMsg" class="mt-2 text-xs text-rose-300 font-mono bg-rose-950/40 border border-rose-500/20 rounded-lg px-3 py-2">
              {{ item.errorMsg }}
            </p>
          </div>

          <div v-if="!stats.recientes || stats.recientes.length === 0" class="text-center py-10 text-zinc-500 text-sm">
            Aún no se ha ejecutado ningún job de postprocesamiento desde Colab.
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { http } from '../api/http'

const props = defineProps({
  active: { type: Boolean, default: true },
})

const emit = defineEmits(['stats-updated'])

const router = useRouter()
const stats = ref(null)
const loading = ref(false)
const requeueing = ref(false)
const error = ref('')
const autoRefresh = ref(true)
const breakdownTab = ref('dia')
const lastUpdatedAt = ref('')

let pollTimer = null

const barPercents = computed(() => {
  const s = stats.value
  if (!s || !s.totalElegibles) {
    return { completados: 0, enProceso: 0, pendientes: 0, errores: 0 }
  }
  const total = s.totalElegibles
  return {
    completados: (s.completados / total) * 100,
    enProceso: (s.enProceso / total) * 100,
    pendientes: (s.pendientesPorProcesar / total) * 100,
    errores: (s.errores / total) * 100,
  }
})

const estadoBadgeClass = (estado) => {
  if (estado === 'completado') return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
  if (estado === 'procesando') return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30'
  if (estado === 'error') return 'bg-rose-500/20 text-rose-300 border-rose-500/30'
  return 'bg-amber-500/20 text-amber-300 border-amber-500/30'
}

const formatDateTime = (raw) => {
  if (!raw) return '-'
  const d = new Date(raw)
  return isNaN(d.getTime()) ? String(raw) : d.toLocaleString()
}

const formatShortDate = (dateStr) => {
  if (!dateStr) return '-'
  const parts = String(dateStr).split('-')
  return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : dateStr
}

const formatDurationSec = (totalSec) => {
  const s = Math.max(0, Math.round(Number(totalSec) || 0))
  if (s < 60) return `${s}s`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m} min`
  const h = Math.floor(m / 60)
  const remM = m % 60
  return remM > 0 ? `${h}h ${remM}m` : `${h}h`
}

const openRecording = (grabacionId) => {
  router.push({
    path: '/grabaciones',
    query: { grabacionId: String(grabacionId) },
  })
}

const scheduleNextPoll = () => {
  if (pollTimer) {
    clearTimeout(pollTimer)
    pollTimer = null
  }
  if (!autoRefresh.value || !props.active) return
  const intervalMs = (stats.value?.enProceso || 0) > 0 ? 10000 : 30000
  pollTimer = setTimeout(() => {
    if (document.visibilityState === 'visible' && props.active && autoRefresh.value) {
      fetchStats()
    } else {
      scheduleNextPoll()
    }
  }, intervalMs)
}

const fetchStats = async () => {
  loading.value = true
  error.value = ''
  try {
    const res = await http.get('/postproceso/stats')
    stats.value = res.data
    lastUpdatedAt.value = new Date().toLocaleTimeString()
    emit('stats-updated', res.data)
  } catch (e) {
    error.value = e.response?.data?.message || 'No se pudieron obtener las estadísticas de postprocesamiento.'
  } finally {
    loading.value = false
    scheduleNextPoll()
  }
}

const requeueErrors = async (payload) => {
  requeueing.value = true
  try {
    await http.post('/postproceso/jobs/requeue', payload)
    await fetchStats()
  } catch (e) {
    alert(e.response?.data?.message || 'No se pudo re-encolar el trabajo.')
  } finally {
    requeueing.value = false
  }
}

const handleVisibilityChange = () => {
  if (document.visibilityState === 'visible' && props.active && autoRefresh.value) {
    fetchStats()
  }
}

watch(
  () => [props.active, autoRefresh.value],
  ([isActive, isAuto]) => {
    if (isActive) {
      if (!stats.value) fetchStats()
      else if (isAuto) scheduleNextPoll()
    } else if (pollTimer) {
      clearTimeout(pollTimer)
      pollTimer = null
    }
  },
)

onMounted(() => {
  fetchStats()
  document.addEventListener('visibilitychange', handleVisibilityChange)
})

onUnmounted(() => {
  if (pollTimer) clearTimeout(pollTimer)
  document.removeEventListener('visibilitychange', handleVisibilityChange)
})
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 10px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.2);
}
</style>
