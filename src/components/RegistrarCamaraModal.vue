<template>
  <div class="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
    <div class="bg-zinc-900 border border-white/10 p-6 rounded-2xl shadow-2xl w-full max-w-xl my-auto">
      <div class="flex justify-between items-center mb-5">
        <div>
          <h3 class="text-xl font-bold text-white">Registrar Cámara IP</h3>
          <p class="text-xs text-zinc-400 mt-0.5">Descubrimiento automático ONVIF o configuración RTSP manual</p>
        </div>
        <button @click="$emit('close')" class="text-zinc-400 hover:text-white text-2xl leading-none px-2 cursor-pointer">&times;</button>
      </div>

      <!-- Selector de Modo -->
      <div class="grid grid-cols-2 gap-2 p-1 bg-zinc-950/70 border border-white/5 rounded-xl mb-5">
        <button
          type="button"
          @click="mode = 'onvif'"
          class="py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
          :class="mode === 'onvif' ? 'bg-teal-500 text-zinc-950 shadow-md' : 'text-zinc-400 hover:text-white'"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
          Asistente ONVIF
        </button>
        <button
          type="button"
          @click="mode = 'manual'"
          class="py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
          :class="mode === 'manual' ? 'bg-teal-500 text-zinc-950 shadow-md' : 'text-zinc-400 hover:text-white'"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
          Manual RTSP
        </button>
      </div>

      <form @submit.prevent="handleSubmit" class="flex flex-col gap-4">
        <!-- Gateway Local -->
        <div>
          <label class="block text-xs font-semibold text-zinc-400 mb-1">Gateway Local</label>
          <select v-model="form.gateway_id" required class="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:border-teal-500 outline-none">
            <option value="" disabled>Seleccione un gateway</option>
            <option v-for="gw in gateways" :key="gw.id" :value="gw.id">
              {{ gw.nombre }} ({{ gw.conectado ? 'Online' : 'Offline' }})
            </option>
          </select>
        </div>

        <!-- Panel Asistente ONVIF -->
        <div v-if="mode === 'onvif'" class="flex flex-col gap-3 bg-zinc-950/60 border border-white/5 rounded-2xl p-4">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-bold text-zinc-300">1. Detectar o indicar IP ONVIF</span>
            <button
              type="button"
              @click="discoverCameras"
              :disabled="!form.gateway_id || discovering"
              class="px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white transition-colors disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
            >
              <svg v-if="discovering" class="animate-spin w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {{ discovering ? 'Buscando...' : 'Buscar en LAN' }}
            </button>
          </div>

          <!-- Lista de cámaras descubiertas -->
          <div v-if="discoveredCameras.length > 0" class="max-h-36 overflow-y-auto space-y-1.5 pr-1">
            <button
              v-for="cam in discoveredCameras"
              :key="`${cam.ip}:${cam.port}`"
              type="button"
              @click="selectDiscoveredCamera(cam)"
              class="w-full text-left px-3 py-2 rounded-xl border transition-colors flex items-center justify-between gap-2 cursor-pointer"
              :class="onvifForm.host === cam.ip && Number(onvifForm.port) === cam.port
                ? 'bg-teal-500/15 border-teal-500/40 text-teal-300'
                : 'bg-zinc-900/70 border-white/5 text-zinc-300 hover:bg-zinc-800'"
            >
              <div class="min-w-0">
                <p class="text-xs font-bold truncate">{{ cam.name }}</p>
                <p class="text-[11px] font-mono text-zinc-400">{{ cam.ip }}:{{ cam.port }} <span v-if="cam.hardware" class="text-zinc-500">· {{ cam.hardware }}</span></p>
              </div>
              <span v-if="cam.ptzHint" class="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30 shrink-0">
                PTZ
              </span>
            </button>
          </div>
          <p v-else-if="discoveryExecuted && !discovering" class="text-[11px] text-zinc-500">
            No se encontraron dispositivos vía multicast. Puedes ingresar la IP y puerto ONVIF manualmente abajo (ej. 80 en Hikvision/Dahua, 2020 en Tapo).
          </p>

          <!-- Host, Puerto y Credenciales ONVIF -->
          <div class="grid grid-cols-3 gap-2 pt-1">
            <div class="col-span-2">
              <label class="block text-[11px] text-zinc-400 mb-1">IP / Host de Cámara</label>
              <input v-model="onvifForm.host" type="text" class="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-teal-500 outline-none font-mono" placeholder="192.168.1.94">
            </div>
            <div>
              <label class="block text-[11px] text-zinc-400 mb-1">Puerto ONVIF</label>
              <input v-model.number="onvifForm.port" type="number" class="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-teal-500 outline-none font-mono" placeholder="80">
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-[11px] text-zinc-400 mb-1">Usuario ONVIF</label>
              <input v-model="onvifForm.username" type="text" class="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-teal-500 outline-none" placeholder="admin">
            </div>
            <div>
              <label class="block text-[11px] text-zinc-400 mb-1">Contraseña ONVIF</label>
              <input v-model="onvifForm.password" type="password" class="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-teal-500 outline-none" placeholder="••••••">
            </div>
          </div>

          <button
            type="button"
            @click="inspectCamera"
            :disabled="!form.gateway_id || !onvifForm.host || inspecting"
            class="w-full py-2 px-3 rounded-xl text-xs font-bold bg-zinc-800 hover:bg-zinc-700 text-teal-400 border border-teal-500/30 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
          >
            <svg v-if="inspecting" class="animate-spin w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            {{ inspecting ? 'Conectando por ONVIF...' : '2. Conectar y extraer perfiles RTSP' }}
          </button>

          <!-- Perfiles extraídos -->
          <div v-if="inspectedData" class="pt-2 border-t border-white/5 space-y-2">
            <div class="flex items-center justify-between text-[11px]">
              <span class="text-zinc-300 font-semibold">
                {{ [inspectedData.deviceInfo?.manufacturer, inspectedData.deviceInfo?.model].filter(Boolean).join(' ') || 'Dispositivo ONVIF' }}
              </span>
              <span v-if="inspectedData.soportaPtz" class="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30 font-bold text-[10px]">
                PTZ Detectado
              </span>
            </div>

            <div class="space-y-1.5 max-h-36 overflow-y-auto pr-1">
              <button
                v-for="prof in inspectedData.profiles"
                :key="prof.token"
                type="button"
                @click="selectInspectedProfile(prof)"
                class="w-full text-left px-3 py-2 rounded-xl border transition-colors cursor-pointer"
                :class="form.onvif_profile_token === prof.token
                  ? 'bg-teal-500/15 border-teal-500 text-white'
                  : 'bg-zinc-900/60 border-white/5 text-zinc-300 hover:bg-zinc-800'"
              >
                <div class="flex items-center justify-between gap-2">
                  <span class="text-xs font-bold">{{ prof.name }}</span>
                  <span class="text-[10px] font-mono text-teal-400">{{ prof.resolution }} · {{ prof.encoding }}</span>
                </div>
                <p class="text-[10px] font-mono text-zinc-500 truncate mt-0.5">{{ prof.rtspUrl }}</p>
              </button>
            </div>
          </div>
        </div>

        <!-- Campos finales comunes (Nombre y URL RTSP) -->
        <div>
          <label class="block text-xs font-semibold text-zinc-400 mb-1">Nombre Descriptivo</label>
          <input v-model="form.nombre" required type="text" class="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:border-teal-500 outline-none" placeholder="Cámara Pasillo">
        </div>

        <div>
          <label class="block text-xs font-semibold text-zinc-400 mb-1">URL RTSP</label>
          <input v-model="form.url_rtsp" required type="text" class="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white font-mono focus:border-teal-500 outline-none" placeholder="rtsp://admin:123@10.0.0.5/live">
        </div>

        <div v-if="onvifNotice" class="text-teal-300 text-xs bg-teal-500/10 border border-teal-500/20 p-2.5 rounded-xl">
          {{ onvifNotice }}
        </div>

        <!-- Calidad de Video / Grabación -->
        <div class="pt-3 border-t border-zinc-800 space-y-2.5">
          <div class="flex items-center justify-between">
            <label class="text-xs text-zinc-300 font-semibold">Calidad de Video / Grabación</label>
            <span class="text-[11px] text-zinc-400">~{{ estimatedMbPer15Min }} MB / 15m</span>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            <button
              v-for="preset in qualityPresets"
              :key="preset.key"
              type="button"
              @click="applyQualityPreset(preset.key)"
              class="px-2 py-1.5 rounded-lg text-[11px] font-semibold border transition cursor-pointer text-center"
              :class="selectedQualityPreset === preset.key
                ? 'bg-teal-500/20 text-teal-300 border-teal-500/40'
                : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200 hover:border-zinc-700'"
            >
              {{ preset.label }}
            </button>
          </div>

          <div v-if="selectedQualityPreset === 'custom'" class="grid grid-cols-2 gap-2.5 pt-1">
            <div>
              <label class="block text-[11px] text-zinc-400 mb-1">Resolución</label>
              <select v-model.number="form.video_resolucion" class="w-full px-2.5 py-1.5 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-100 focus:border-teal-500 focus:outline-none">
                <option :value="720">720p (HD)</option>
                <option :value="1080">1080p (Full HD)</option>
                <option :value="1440">1440p (2K)</option>
                <option :value="0">Nativa (Original)</option>
              </select>
            </div>
            <div>
              <label class="block text-[11px] text-zinc-400 mb-1">FPS ({{ form.video_fps }})</label>
              <input v-model.number="form.video_fps" type="range" min="10" max="30" step="5" class="w-full accent-teal-500 mt-1.5" />
            </div>
            <div>
              <label class="block text-[11px] text-zinc-400 mb-1">Bitrate ({{ form.video_bitrate_kbps }} kbps)</label>
              <input v-model.number="form.video_bitrate_kbps" type="range" min="800" max="6000" step="100" class="w-full accent-teal-500 mt-1.5" />
            </div>
            <div>
              <label class="block text-[11px] text-zinc-400 mb-1">Preset x264</label>
              <select v-model="form.video_preset" class="w-full px-2.5 py-1.5 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-100 focus:border-teal-500 focus:outline-none">
                <option value="ultrafast">ultrafast (menor CPU)</option>
                <option value="superfast">superfast</option>
                <option value="veryfast">veryfast (mejor calidad)</option>
              </select>
            </div>
          </div>
        </div>
        <div v-if="error" class="text-red-400 text-xs bg-red-500/10 border border-red-500/20 p-2.5 rounded-xl">
          {{ error }}
        </div>

        <div class="flex justify-end gap-3 mt-2">
          <button type="button" @click="$emit('close')" class="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl text-sm font-semibold transition cursor-pointer">Cancelar</button>
          <button type="submit" :disabled="loading" class="px-5 py-2 bg-teal-500 hover:bg-teal-400 text-zinc-950 font-bold rounded-xl text-sm transition disabled:opacity-50 cursor-pointer">
            {{ loading ? 'Guardando...' : 'Registrar' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { http } from '../api/http'

const emit = defineEmits(['close'])

const mode = ref('onvif')
const form = ref({
  tipo_origen: 'RTSP',
  nombre: '',
  url_rtsp: '',
  gateway_id: '',
  video_resolucion: 1080,
  video_fps: 20,
  video_bitrate_kbps: 2500,
  video_preset: 'veryfast',
  onvif_habilitado: false,
  onvif_host: '',
  onvif_puerto: null,
  onvif_usuario: '',
  onvif_password: '',
  onvif_profile_token: '',
  soporta_ptz: false,
  fabricante: '',
  modelo: '',
})

const qualityPresets = [
  { key: 'eco', label: 'Eco 720p', resolution: 720, fps: 15, bitrate: 1500, preset: 'superfast' },
  { key: 'standard', label: 'Estándar 1080p', resolution: 1080, fps: 20, bitrate: 2500, preset: 'veryfast' },
  { key: 'high', label: 'Alta 1080p', resolution: 1080, fps: 25, bitrate: 3500, preset: 'veryfast' },
  { key: 'custom', label: 'Personalizado', resolution: null, fps: null, bitrate: null, preset: null },
]

const selectedQualityPreset = ref('standard')

function applyQualityPreset(key) {
  selectedQualityPreset.value = key
  const found = qualityPresets.find((p) => p.key === key)
  if (found && found.resolution !== null) {
    form.value.video_resolucion = found.resolution
    form.value.video_fps = found.fps
    form.value.video_bitrate_kbps = found.bitrate
    form.value.video_preset = found.preset
  }
}

const estimatedMbPer15Min = computed(() => {
  return Math.round(((Number(form.value.video_bitrate_kbps) + 128) * 900) / 8192)
})

const onvifForm = ref({
  host: '',
  port: 80,
  username: '',
  password: '',
})

const gateways = ref([])
const discoveredCameras = ref([])
const discoveryExecuted = ref(false)
const discovering = ref(false)
const inspecting = ref(false)
const inspectedData = ref(null)

const loading = ref(false)
const error = ref('')
const onvifNotice = ref('')

onMounted(async () => {
  try {
    const res = await http.get('/gateways')
    gateways.value = res.data
    const onlineGw = gateways.value.find((g) => g.conectado)
    if (onlineGw) {
      form.value.gateway_id = onlineGw.id
    }
  } catch (err) {
    error.value = 'Error al cargar gateways'
  }
})

const discoverCameras = async () => {
  if (!form.value.gateway_id) return
  discovering.value = true
  discoveryExecuted.value = false
  error.value = ''
  onvifNotice.value = ''

  try {
    const res = await http.post('/onvif/discover', {
      gateway_id: Number(form.value.gateway_id),
      timeoutMs: 3500,
    })
    discoveredCameras.value = res.data?.cameras || []
    discoveryExecuted.value = true
  } catch (err) {
    error.value = err.response?.data?.message || 'Error al escanear cámaras ONVIF en la red local'
  } finally {
    discovering.value = false
  }
}

const selectDiscoveredCamera = (cam) => {
  onvifForm.value.host = cam.ip
  onvifForm.value.port = cam.port || 80
  inspectedData.value = null
  if (!form.value.nombre && cam.name) {
    form.value.nombre = cam.name
  }
}

const inspectCamera = async () => {
  if (!form.value.gateway_id || !onvifForm.value.host) return
  inspecting.value = true
  error.value = ''
  onvifNotice.value = ''
  inspectedData.value = null

  try {
    const res = await http.post('/onvif/inspect', {
      gateway_id: Number(form.value.gateway_id),
      host: onvifForm.value.host.trim(),
      port: Number(onvifForm.value.port) || 80,
      username: onvifForm.value.username,
      password: onvifForm.value.password,
    })

    inspectedData.value = res.data
    if (!form.value.nombre && res.data?.deviceInfo?.model) {
      form.value.nombre = `${res.data.deviceInfo.manufacturer || ''} ${res.data.deviceInfo.model}`.trim()
    }

    // Auto-seleccionar el primer perfil por defecto
    if (res.data?.profiles?.length > 0) {
      selectInspectedProfile(res.data.profiles[0])
    }
  } catch (err) {
    error.value = err.response?.data?.message || 'No se pudo conectar por ONVIF (verifica IP, puerto y credenciales)'
  } finally {
    inspecting.value = false
  }
}

const selectInspectedProfile = (prof) => {
  form.value.url_rtsp = prof.rtspUrl
  form.value.onvif_habilitado = true
  form.value.onvif_host = onvifForm.value.host.trim()
  form.value.onvif_puerto = Number(onvifForm.value.port) || 80
  form.value.onvif_usuario = onvifForm.value.username
  form.value.onvif_password = onvifForm.value.password
  form.value.onvif_profile_token = prof.token
  form.value.soporta_ptz = Boolean(inspectedData.value?.soportaPtz || prof.ptzSupported)
  form.value.fabricante = inspectedData.value?.deviceInfo?.manufacturer || ''
  form.value.modelo = inspectedData.value?.deviceInfo?.model || ''
  onvifNotice.value = `Perfil "${prof.name}" (${prof.resolution}) aplicado automáticamente.`
}

const handleSubmit = async () => {
  loading.value = true
  error.value = ''
  try {
    const payload = {
      tipo_origen: form.value.tipo_origen,
      nombre: form.value.nombre,
      url_rtsp: form.value.url_rtsp,
      gateway_id: Number(form.value.gateway_id),
      video_resolucion: Number(form.value.video_resolucion),
      video_fps: Number(form.value.video_fps),
      video_bitrate_kbps: Number(form.value.video_bitrate_kbps),
      video_preset: form.value.video_preset,
    }

    if (form.value.onvif_habilitado) {
      payload.onvif_habilitado = 1
      payload.onvif_host = form.value.onvif_host
      payload.onvif_puerto = form.value.onvif_puerto
      payload.onvif_usuario = form.value.onvif_usuario
      payload.onvif_password = form.value.onvif_password
      payload.onvif_profile_token = form.value.onvif_profile_token
      payload.soporta_ptz = form.value.soporta_ptz ? 1 : 0
      payload.fabricante = form.value.fabricante
      payload.modelo = form.value.modelo
    }

    await http.post('/transmisiones', payload)
    window.dispatchEvent(new CustomEvent('rtsp-camera-registered'))
    emit('close')
  } catch (err) {
    error.value = err.response?.data?.message || 'Error al guardar'
  } finally {
    loading.value = false
  }
}
</script>
