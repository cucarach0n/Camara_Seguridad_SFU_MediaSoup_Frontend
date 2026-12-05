<template>
  <div class="w-full max-w-[1440px] mx-auto animate-[fade-in_0.4s_ease-out] flex flex-col gap-5 pb-8">
    <!-- Cabecera -->
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-3">
        <div class="p-2.5 bg-gradient-to-br from-teal-500 to-cyan-500 rounded-xl shadow-lg shadow-teal-500/20">
          <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <div>
          <div class="flex items-center gap-2.5">
            <h2 class="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-zinc-400">
              Galería de Detecciones IA
            </h2>
            <span class="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-teal-500/15 text-teal-300 border border-teal-500/30">
              {{ total }} {{ total === 1 ? 'imagen' : 'imágenes' }}
            </span>
          </div>
          <p class="text-zinc-500 text-sm font-medium">
            Capturas estructuradas por usuario y cámara con respaldo automático en Google Drive
          </p>
        </div>
      </div>

      <button
        type="button"
        @click="fetchGallery"
        :disabled="loading"
        class="px-3.5 py-2 rounded-xl text-xs font-bold bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-white/10 transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
      >
        <svg class="w-4 h-4" :class="{ 'animate-spin': loading }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        Actualizar
      </button>
    </div>

    <!-- Barra de Filtros -->
    <div class="bg-zinc-900/50 backdrop-blur-xl border border-white/5 rounded-2xl p-4 flex flex-col gap-3 shadow-xl">
      <div class="flex flex-wrap items-center gap-3">
        <!-- Categorías -->
        <div class="flex items-center gap-1.5 flex-wrap">
          <button
            v-for="cat in categoryFilters"
            :key="cat.value"
            type="button"
            @click="setCategory(cat.value)"
            class="px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center gap-1.5"
            :class="filters.categoria === cat.value
              ? cat.activeClass
              : 'bg-zinc-950/70 text-zinc-400 border-white/5 hover:text-zinc-200'"
          >
            <span v-if="cat.dotClass" class="w-1.5 h-1.5 rounded-full" :class="cat.dotClass"></span>
            <span>{{ cat.label }}</span>
          </button>
        </div>

        <div class="h-5 w-px bg-white/10 hidden md:block"></div>

        <!-- Selector de Cámara -->
        <select
          v-model="filters.transmisionId"
          @change="resetAndFetch"
          class="bg-zinc-950/80 border border-white/10 rounded-xl px-3 py-1.5 text-xs font-medium text-zinc-200 focus:outline-none focus:border-teal-500/50"
        >
          <option value="">Todas las cámaras</option>
          <option v-for="cam in cameras" :key="cam.id" :value="String(cam.id)">
            {{ cam.nombre }}{{ cam.eliminada ? ' (Eliminada)' : '' }}
          </option>
        </select>

        <!-- Selector de Usuario (solo ADMIN) -->
        <select
          v-if="authStore.isAdmin() && users.length > 0"
          v-model="filters.userId"
          @change="resetAndFetch"
          class="bg-zinc-950/80 border border-white/10 rounded-xl px-3 py-1.5 text-xs font-medium text-zinc-200 focus:outline-none focus:border-teal-500/50"
        >
          <option value="">Todos los usuarios</option>
          <option v-for="u in users" :key="u.id" :value="String(u.id)">
            {{ u.username }} (ID {{ u.id }})
          </option>
        </select>

        <!-- Rango de Fechas -->
        <div class="flex items-center gap-2 flex-wrap ml-auto">
          <div class="flex items-center gap-1.5">
            <span class="text-[11px] text-zinc-500 font-semibold">Desde:</span>
            <input
              type="date"
              v-model="filters.desde"
              @change="resetAndFetch"
              class="bg-zinc-950/80 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs font-mono text-zinc-200 focus:outline-none focus:border-teal-500/50"
            />
          </div>
          <div class="flex items-center gap-1.5">
            <span class="text-[11px] text-zinc-500 font-semibold">Hasta:</span>
            <input
              type="date"
              v-model="filters.hasta"
              @change="resetAndFetch"
              class="bg-zinc-950/80 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs font-mono text-zinc-200 focus:outline-none focus:border-teal-500/50"
            />
          </div>
          <button
            type="button"
            @click="applyQuickRange('today')"
            class="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 border border-white/5 cursor-pointer"
          >
            Hoy
          </button>
          <button
            type="button"
            @click="applyQuickRange('7d')"
            class="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 border border-white/5 cursor-pointer"
          >
            7 días
          </button>
          <button
            type="button"
            @click="applyQuickRange('all')"
            class="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 border border-white/5 cursor-pointer"
          >
            Todo
          </button>
        </div>
      </div>
    </div>

    <!-- Estados de Carga / Error / Vacío -->
    <div v-if="loading && items.length === 0" class="py-24 flex justify-center items-center">
      <svg class="animate-spin h-10 w-10 text-teal-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
      </svg>
    </div>

    <div v-else-if="error" class="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-sm font-medium">
      {{ error }}
    </div>

    <div v-else-if="items.length === 0" class="py-20 flex flex-col items-center justify-center bg-zinc-900/40 border border-white/5 rounded-3xl text-center px-4">
      <svg class="w-14 h-14 text-zinc-700 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
      <p class="text-zinc-400 font-semibold">No hay imágenes de detecciones para los filtros seleccionados.</p>
      <p class="text-zinc-600 text-xs mt-1">Activa la Detección IA en tus cámaras para empezar a capturar eventos.</p>
    </div>

    <!-- Cuadrícula de Imágenes -->
    <div v-else class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
      <div
        v-for="(item, idx) in items"
        :key="item.id"
        @click="openLightbox(idx)"
        class="group bg-zinc-900/60 border border-white/5 hover:border-teal-500/40 rounded-2xl overflow-hidden shadow-lg hover:shadow-teal-500/10 transition-all cursor-pointer flex flex-col"
      >
        <div class="relative aspect-video bg-black overflow-hidden">
          <img
            :src="getImageUrl(item.id)"
            :alt="`${translateLabel(item.clase)} - ${item.transmision_nombre || 'Cámara'}`"
            loading="lazy"
            class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />

          <!-- Badge Categoría + Confianza -->
          <div class="absolute top-2 left-2 flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-black/70 backdrop-blur-sm border border-white/10">
            <span class="w-1.5 h-1.5 rounded-full" :class="getCategoryDotClass(item.categoria)"></span>
            <span class="text-[11px] font-bold text-white">{{ translateLabel(item.clase) }}</span>
            <span class="text-[10px] font-mono text-zinc-300">{{ Math.round(item.confianza * 100) }}%</span>
          </div>

          <!-- Indicador Google Drive -->
          <div
            v-if="item.subido_drive"
            class="absolute top-2 right-2 w-6 h-6 rounded-lg bg-blue-500/80 text-white flex items-center justify-center backdrop-blur-sm shadow"
            title="Respaldado en Google Drive"
          >
            <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M22.016 16.518L15.342 5.011H8.694l6.674 11.507h6.648zm-16.143-6.52L2.52 16.516a2.002 2.002 0 00.17 2.016A2.004 2.004 0 004.385 19.5h13.31l-3.352-5.787H5.873zm3.795-1.272L13.018 3.53a2.008 2.008 0 00-1.742-1.03H4.632a2.004 2.004 0 00-1.745 1.026L10.51 16.52l-.842-7.794z" />
            </svg>
          </div>

          <!-- Cantidad si > 1 -->
          <div
            v-if="item.cantidad > 1"
            class="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/75 text-[10px] font-mono font-bold text-teal-300 border border-teal-500/30"
          >
            x{{ item.cantidad }}
          </div>
        </div>

        <div class="p-3 flex flex-col gap-1">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-bold text-zinc-200 truncate" :title="item.transmision_nombre || 'Cámara eliminada'">
              {{ item.transmision_nombre || `Cámara #${item.transmision_id || '?'}` }}
            </span>
            <span
              v-if="item.camara_eliminada"
              class="shrink-0 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30"
            >
              Eliminada
            </span>
          </div>
          <div class="flex items-center justify-between text-[11px] font-mono text-zinc-500">
            <span>{{ formatDateTime(item.detectado_en) }}</span>
            <span v-if="item.grabacion_id" class="text-teal-400 font-semibold">Clip DVR</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Paginación -->
    <div v-if="totalPages > 1" class="flex items-center justify-center gap-3 pt-2">
      <button
        type="button"
        :disabled="page <= 1 || loading"
        @click="goToPage(page - 1)"
        class="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-white/10 disabled:opacity-40 cursor-pointer"
      >
        Anterior
      </button>
      <span class="text-xs font-mono text-zinc-400">
        Página <strong class="text-white">{{ page }}</strong> de {{ totalPages }}
      </span>
      <button
        type="button"
        :disabled="page >= totalPages || loading"
        @click="goToPage(page + 1)"
        class="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-white/10 disabled:opacity-40 cursor-pointer"
      >
        Siguiente
      </button>
    </div>

    <!-- Visor Lightbox -->
    <Teleport to="body">
      <div
        v-if="activeItem"
        class="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
        @click.self="closeLightbox"
      >
        <div class="bg-zinc-950 border border-white/10 rounded-2xl w-[95vw] max-w-7xl overflow-hidden shadow-2xl flex flex-col max-h-[94vh]">
          <!-- Barra superior Lightbox -->
          <div class="px-4 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-2.5 min-w-0">
              <span class="w-2.5 h-2.5 rounded-full shrink-0" :class="getCategoryDotClass(activeItem.categoria)"></span>
              <h3 class="text-sm sm:text-base font-bold text-white truncate">
                {{ translateLabel(activeItem.clase) }} ({{ Math.round(activeItem.confianza * 100) }}%)
                <span class="text-zinc-400 font-normal">· {{ activeItem.transmision_nombre || `Cámara #${activeItem.transmision_id || '?'}` }}</span>
              </h3>
              <span
                v-if="activeItem.camara_eliminada"
                class="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30"
              >
                Eliminada
              </span>
            </div>

            <div class="flex items-center gap-2">
              <button
                v-if="activeItem.bboxes && activeItem.bboxes.length > 0"
                type="button"
                @click="toggleLightboxBoxes"
                class="px-2.5 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer"
                :class="showLightboxBoxes
                  ? 'bg-teal-500/20 text-teal-300 border-teal-500/40'
                  : 'bg-zinc-900 text-zinc-400 border-white/10 hover:text-white'"
              >
                {{ showLightboxBoxes ? 'Ocultar contornos' : 'Mostrar contornos' }}
              </button>
              <button
                type="button"
                @click="closeLightbox"
                class="w-8 h-8 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center cursor-pointer"
                title="Cerrar (Esc)"
              >
                ✕
              </button>
            </div>
          </div>

          <!-- Imagen con Canvas de Contornos -->
          <div class="relative flex-1 bg-black flex items-center justify-center overflow-hidden min-h-[360px] sm:min-h-[500px]">
            <button
              v-if="activeIndex > 0"
              type="button"
              @click="prevLightbox"
              class="absolute left-3 z-20 w-10 h-10 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/15 flex items-center justify-center cursor-pointer"
              title="Anterior"
            >
              ‹
            </button>

            <div class="relative w-full h-full flex items-center justify-center">
              <img
                ref="lightboxImg"
                :src="getImageUrl(activeItem.id)"
                alt="Captura de detección"
                @load="drawLightboxBoxes"
                class="w-full h-full max-h-[78vh] object-contain select-none"
              />
              <canvas
                ref="lightboxCanvas"
                class="absolute inset-0 w-full h-full pointer-events-none"
              ></canvas>
            </div>

            <button
              v-if="activeIndex < items.length - 1"
              type="button"
              @click="nextLightbox"
              class="absolute right-3 z-20 w-10 h-10 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/15 flex items-center justify-center cursor-pointer"
              title="Siguiente"
            >
              ›
            </button>
          </div>

          <!-- Pie con metadatos y acciones -->
          <div class="px-4 py-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 bg-zinc-900/60">
            <div class="flex flex-wrap items-center gap-3 text-xs text-zinc-400 font-mono">
              <span>{{ new Date(activeItem.detectado_en).toLocaleString() }}</span>
              <span v-if="activeItem.tamanio_bytes">· {{ formatBytes(activeItem.tamanio_bytes) }}</span>
              <span v-if="activeItem.username && authStore.isAdmin()">· Usuario: {{ activeItem.username }}</span>
              <span
                class="px-2 py-0.5 rounded text-[10px] font-bold"
                :class="activeItem.subido_drive
                  ? 'bg-blue-500/15 text-blue-300 border border-blue-500/30'
                  : 'bg-zinc-800 text-zinc-400 border border-white/10'"
              >
                {{ activeItem.subido_drive ? 'En Google Drive' : 'Solo Local (pendiente Drive)' }}
              </span>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <button
                v-if="activeItem.grabacion_id"
                type="button"
                @click="goToRecording(activeItem)"
                class="px-3 py-1.5 rounded-lg text-xs font-bold bg-teal-500 hover:bg-teal-400 text-zinc-950 transition cursor-pointer"
              >
                Ir al video ({{ formatOffsetClock(activeItem.segundo_offset) }})
              </button>
              <a
                v-if="activeItem.url_drive"
                :href="activeItem.url_drive"
                target="_blank"
                class="px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border border-blue-500/30 transition"
              >
                Google Drive
              </a>
              <a
                :href="getImageUrl(activeItem.id)"
                :download="`deteccion_${activeItem.id}_${activeItem.clase}.jpg`"
                class="px-3 py-1.5 rounded-lg text-xs font-bold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-white/10 transition"
              >
                Descargar
              </a>
              <button
                type="button"
                @click="deleteItem(activeItem)"
                :disabled="deleting"
                class="px-3 py-1.5 rounded-lg text-xs font-bold bg-red-500/15 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/30 transition cursor-pointer disabled:opacity-50"
              >
                {{ deleting ? 'Eliminando...' : 'Eliminar' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { http } from '../api/http'
import { useAuthStore } from '../stores/auth.store'

const router = useRouter()
const authStore = useAuthStore()

const items = ref([])
const cameras = ref([])
const users = ref([])
const total = ref(0)
const page = ref(1)
const limit = ref(30)
const totalPages = ref(1)
const loading = ref(true)
const error = ref('')
const deleting = ref(false)

const filters = ref({
  categoria: '',
  transmisionId: '',
  userId: '',
  desde: '',
  hasta: '',
})

const activeIndex = ref(-1)
const showLightboxBoxes = ref(true)
const lightboxImg = ref(null)
const lightboxCanvas = ref(null)

const activeItem = computed(() => (activeIndex.value >= 0 ? items.value[activeIndex.value] || null : null))

const categoryFilters = [
  { value: '', label: 'Todos', dotClass: '', activeClass: 'bg-zinc-800 text-white border-white/20' },
  { value: 'persona', label: 'Personas', dotClass: 'bg-teal-400', activeClass: 'bg-teal-500/20 text-teal-300 border-teal-500/40' },
  { value: 'animal', label: 'Animales', dotClass: 'bg-amber-400', activeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/40' },
  { value: 'vehiculo', label: 'Vehículos', dotClass: 'bg-purple-400', activeClass: 'bg-purple-500/20 text-purple-300 border-purple-500/40' },
  { value: 'otro', label: 'Otros', dotClass: 'bg-zinc-400', activeClass: 'bg-zinc-700 text-zinc-100 border-zinc-500/40' },
]

const labelTranslations = {
  person: 'Persona',
  dog: 'Perro',
  cat: 'Gato',
  bird: 'Ave',
  horse: 'Caballo',
  cow: 'Vaca',
  sheep: 'Oveja',
  car: 'Auto',
  motorcycle: 'Moto',
  bus: 'Autobús',
  truck: 'Camión',
  bicycle: 'Bicicleta',
  backpack: 'Mochila',
}

const categoryStrokeColors = {
  persona: '#14b8a6',
  animal: '#f59e0b',
  vehiculo: '#a855f7',
  otro: '#a1a1aa',
}

const translateLabel = (cls) => labelTranslations[cls] || cls || 'Objeto'

const getCategoryDotClass = (cat) => {
  if (cat === 'persona') return 'bg-teal-400'
  if (cat === 'animal') return 'bg-amber-400'
  if (cat === 'vehiculo') return 'bg-purple-400'
  return 'bg-zinc-400'
}

const getImageUrl = (id) => {
  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000'
  return `${backendUrl}/api/detecciones/imagen/${id}?token=${authStore.token}`
}

const formatDateInput = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

const formatDateTime = (iso) => {
  const d = new Date(iso)
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')} ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`
}

const formatOffsetClock = (sec) => {
  const s = Math.max(0, Number(sec) || 0)
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`
}

const formatBytes = (bytes) => {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

const fetchGallery = async () => {
  loading.value = true
  error.value = ''
  try {
    const params = {
      page: page.value,
      limit: limit.value,
    }
    if (filters.value.categoria) params.categoria = filters.value.categoria
    if (filters.value.transmisionId) params.transmisionId = filters.value.transmisionId
    if (filters.value.userId) params.userId = filters.value.userId
    if (filters.value.desde) params.desde = filters.value.desde
    if (filters.value.hasta) params.hasta = filters.value.hasta

    const res = await http.get('/detecciones/galeria', { params })
    items.value = Array.isArray(res.data?.items) ? res.data.items : []
    total.value = Number(res.data?.total || 0)
    totalPages.value = Number(res.data?.totalPages || 1)
    if (Array.isArray(res.data?.cameras)) cameras.value = res.data.cameras
    if (Array.isArray(res.data?.users)) users.value = res.data.users
  } catch (err) {
    error.value = err.response?.data?.message || 'No se pudo cargar la galería de detecciones'
  } finally {
    loading.value = false
  }
}

const resetAndFetch = () => {
  page.value = 1
  fetchGallery()
}

const setCategory = (val) => {
  filters.value.categoria = val
  resetAndFetch()
}

const applyQuickRange = (preset) => {
  const today = new Date()
  if (preset === 'today') {
    const str = formatDateInput(today)
    filters.value.desde = str
    filters.value.hasta = str
  } else if (preset === '7d') {
    const past = new Date(today)
    past.setDate(past.getDate() - 6)
    filters.value.desde = formatDateInput(past)
    filters.value.hasta = formatDateInput(today)
  } else {
    filters.value.desde = ''
    filters.value.hasta = ''
  }
  resetAndFetch()
}

const goToPage = (p) => {
  if (p < 1 || p > totalPages.value) return
  page.value = p
  activeIndex.value = -1
  fetchGallery()
}

const openLightbox = (idx) => {
  activeIndex.value = idx
  nextTick(() => drawLightboxBoxes())
}

const closeLightbox = () => {
  activeIndex.value = -1
}

const prevLightbox = () => {
  if (activeIndex.value > 0) activeIndex.value--
}

const nextLightbox = () => {
  if (activeIndex.value < items.value.length - 1) activeIndex.value++
}

const toggleLightboxBoxes = () => {
  showLightboxBoxes.value = !showLightboxBoxes.value
  drawLightboxBoxes()
}

const drawLightboxBoxes = () => {
  const canvas = lightboxCanvas.value
  const img = lightboxImg.value
  const item = activeItem.value
  if (!canvas || !img || !item) return

  const cw = canvas.clientWidth
  const ch = canvas.clientHeight
  const nw = img.naturalWidth
  const nh = img.naturalHeight
  if (!cw || !ch || !nw || !nh) return

  const dpr = window.devicePixelRatio || 1
  canvas.width = Math.round(cw * dpr)
  canvas.height = Math.round(ch * dpr)
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, cw, ch)

  if (!showLightboxBoxes.value || !Array.isArray(item.bboxes) || item.bboxes.length === 0) return

  // Cálculo geométrico exacto para object-contain independientemente del tamaño del modal
  const scale = Math.min(cw / nw, ch / nh)
  const renderW = nw * scale
  const renderH = nh * scale
  const offsetX = (cw - renderW) / 2
  const offsetY = (ch - renderH) / 2

  const stroke = categoryStrokeColors[item.categoria] || categoryStrokeColors.otro
  ctx.strokeStyle = stroke
  ctx.lineWidth = 2.5

  for (const box of item.bboxes) {
    if (!Array.isArray(box) || box.length < 4) continue
    const [nx, ny, bw, bh] = box
    ctx.strokeRect(
      offsetX + nx * renderW,
      offsetY + ny * renderH,
      bw * renderW,
      bh * renderH,
    )
  }
}

const goToRecording = (item) => {
  if (!item.grabacion_id) return
  closeLightbox()
  router.push({
    path: '/grabaciones',
    query: {
      grabacionId: String(item.grabacion_id),
      t: String(Math.max(0, Number(item.segundo_offset) || 0)),
    },
  })
}

const deleteItem = async (item) => {
  if (!confirm('¿Eliminar permanentemente esta imagen de detección (local y Google Drive)?')) return
  deleting.value = true
  try {
    await http.delete(`/detecciones/${item.id}`)
    items.value = items.value.filter((i) => i.id !== item.id)
    total.value = Math.max(0, total.value - 1)
    if (items.value.length === 0) {
      closeLightbox()
    } else if (activeIndex.value >= items.value.length) {
      activeIndex.value = items.value.length - 1
    }
  } catch (err) {
    alert(err.response?.data?.message || 'Error al eliminar la imagen')
  } finally {
    deleting.value = false
  }
}

const handleKeydown = (e) => {
  if (!activeItem.value) return
  if (e.key === 'Escape') closeLightbox()
  else if (e.key === 'ArrowLeft') prevLightbox()
  else if (e.key === 'ArrowRight') nextLightbox()
}

watch(activeItem, () => {
  nextTick(() => drawLightboxBoxes())
})

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
  window.addEventListener('resize', drawLightboxBoxes)
  fetchGallery()
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('resize', drawLightboxBoxes)
})
</script>
