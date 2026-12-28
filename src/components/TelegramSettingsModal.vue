<template>
  <Teleport to="body">
    <div
      class="fixed inset-0 z-[80] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-[fade-in_0.2s_ease-out]"
      @click.self="$emit('close')"
    >
      <div class="bg-zinc-950 border border-white/10 rounded-2xl w-full max-w-xl max-h-[92dvh] overflow-hidden shadow-2xl flex flex-col">
        <!-- Cabecera -->
        <div class="px-5 py-3.5 border-b border-white/10 bg-zinc-900/70 flex items-center justify-between gap-3 shrink-0">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-9 h-9 rounded-xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-sky-300 shrink-0">
              <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z" />
              </svg>
            </div>
            <div class="min-w-0">
              <h3 class="text-sm sm:text-base font-black text-white truncate">Integración Telegram Bot</h3>
              <p class="text-[11px] text-zinc-400 truncate">Alertas IA con foto, capturas en vivo y comandos remotos</p>
            </div>
          </div>
          <button
            type="button"
            @click="$emit('close')"
            class="w-8 h-8 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Cerrar configuración de Telegram"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Cuerpo con scroll -->
        <div class="p-4 sm:p-5 overflow-y-auto custom-scrollbar space-y-4">
          <div v-if="loading" class="py-14 flex items-center justify-center gap-2 text-zinc-400 text-xs">
            <svg class="animate-spin w-5 h-5 text-sky-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <span>Cargando configuración de Telegram...</span>
          </div>

          <template v-else-if="config">
            <!-- Aviso si falta TELEGRAM_BOT_TOKEN en .env -->
            <div
              v-if="!config.botConfigured"
              class="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 leading-relaxed"
            >
              <strong>Bot no configurado:</strong> agrega <code>TELEGRAM_BOT_TOKEN</code> en <code>backend/.env</code> y reinicia el backend para habilitar alertas y comandos bidireccionales.
            </div>

            <!-- Feedback -->
            <div
              v-if="feedback"
              class="p-3 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2"
              :class="feedback.type === 'error'
                ? 'bg-red-500/10 border-red-500/30 text-red-300'
                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'"
            >
              <span>{{ feedback.message }}</span>
              <button type="button" @click="feedback = null" class="text-zinc-400 hover:text-white cursor-pointer">✕</button>
            </div>

            <!-- Sección 1: Vinculación Multiusuario -->
            <div class="bg-zinc-900/60 border border-white/10 rounded-2xl p-4 space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="text-xs font-black uppercase tracking-wider text-zinc-300">Estado de Vinculación</span>
                <span
                  class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase border"
                  :class="config.linked
                    ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                    : 'bg-zinc-800 border-white/10 text-zinc-400'"
                >
                  {{ config.linked ? 'Vinculado' : 'Sin vincular' }}
                </span>
              </div>

              <div v-if="config.linked" class="flex flex-wrap items-center justify-between gap-3">
                <div class="text-xs text-zinc-300">
                  <p class="font-bold text-white">
                    {{ config.telegramFirstName || 'Usuario Telegram' }}
                    <span v-if="config.telegramUsername" class="text-sky-300 font-mono"> @{{ config.telegramUsername }}</span>
                  </p>
                  <p class="text-[11px] font-mono text-zinc-500">Chat ID: {{ config.chatIdMasked }}</p>
                </div>
                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    @click="sendTest"
                    :disabled="testing || !config.botConfigured"
                    class="px-3 py-1.5 rounded-xl text-xs font-bold bg-sky-500/20 hover:bg-sky-500/35 text-sky-200 border border-sky-400/30 transition cursor-pointer disabled:opacity-50"
                  >
                    {{ testing ? 'Enviando...' : 'Probar alerta' }}
                  </button>
                  <button
                    type="button"
                    @click="unlink"
                    :disabled="unlinking"
                    class="px-3 py-1.5 rounded-xl text-xs font-bold bg-red-500/15 hover:bg-red-500 text-red-300 hover:text-white border border-red-500/30 transition cursor-pointer disabled:opacity-50"
                  >
                    Desvincular
                  </button>
                </div>
              </div>

              <div v-else class="space-y-3">
                <p class="text-xs text-zinc-400 leading-relaxed">
                  Genera un código temporal de 6 dígitos (válido por 5 minutos) y envíaselo a tu bot para vincular tu cuenta con acceso seguro a tus cámaras.
                </p>

                <div v-if="linkCode && remainingSeconds > 0" class="p-3 rounded-xl bg-zinc-950 border border-sky-400/30 flex flex-col gap-2">
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-[11px] font-semibold text-zinc-400">Envía este comando al bot:</span>
                    <span class="text-[11px] font-mono font-bold text-amber-300">{{ formattedCountdown }}</span>
                  </div>
                  <div class="flex items-center gap-2">
                    <code class="flex-1 px-3 py-2 rounded-lg bg-zinc-900 text-sky-300 font-mono text-sm font-black tracking-wider text-center select-all">
                      /vincular {{ linkCode }}
                    </code>
                    <button
                      type="button"
                      @click="copyLinkCommand"
                      class="px-3 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-zinc-950 text-xs font-bold cursor-pointer shrink-0"
                    >
                      {{ copied ? 'Copiado' : 'Copiar' }}
                    </button>
                  </div>
                  <a
                    v-if="config.botUsername"
                    :href="`https://t.me/${config.botUsername}`"
                    target="_blank"
                    rel="noopener"
                    class="text-center text-xs font-bold text-sky-300 hover:underline pt-0.5"
                  >
                    Abrir @{{ config.botUsername }} en Telegram ↗
                  </a>
                </div>

                <div class="flex flex-wrap gap-2">
                  <button
                    type="button"
                    @click="generateCode"
                    :disabled="generatingCode || !config.botConfigured"
                    class="px-3.5 py-2 rounded-xl text-xs font-bold bg-sky-500 hover:bg-sky-400 text-zinc-950 transition cursor-pointer disabled:opacity-50"
                  >
                    {{ generatingCode ? 'Generando...' : (linkCode && remainingSeconds > 0 ? 'Regenerar código' : 'Generar código (5 min)') }}
                  </button>
                  <button
                    v-if="linkCode && remainingSeconds > 0"
                    type="button"
                    @click="loadConfig"
                    class="px-3 py-2 rounded-xl text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 cursor-pointer"
                  >
                    Ya lo envié · Verificar
                  </button>
                </div>
              </div>
            </div>

            <!-- Sección 2: Preferencias de Alertas -->
            <div class="bg-zinc-900/60 border border-white/10 rounded-2xl p-4 space-y-4">
              <div class="flex items-center justify-between">
                <div>
                  <span class="text-xs font-black uppercase tracking-wider text-zinc-300 block">Alertas de Detección</span>
                  <span class="text-[11px] text-zinc-500">Configura qué eventos llegan a tu Telegram</span>
                </div>
                <label class="inline-flex items-center gap-2 cursor-pointer">
                  <input v-model="form.habilitado" type="checkbox" class="w-4 h-4 accent-teal-500 cursor-pointer" />
                  <span class="text-xs font-bold text-zinc-200">Activo</span>
                </label>
              </div>

              <div :class="!form.habilitado ? 'opacity-50 pointer-events-none' : ''" class="space-y-4">
                <!-- Categorías -->
                <div>
                  <span class="block text-[11px] font-semibold text-zinc-400 mb-2">Categorías a notificar</span>
                  <div class="flex flex-wrap gap-1.5">
                    <button
                      v-for="cat in categoryOptions"
                      :key="cat.value"
                      type="button"
                      @click="toggleCategory(cat.value)"
                      class="px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer"
                      :class="form.categorias.includes(cat.value)
                        ? cat.activeClass
                        : 'bg-zinc-950 text-zinc-400 border-white/10 hover:text-zinc-200'"
                    >
                      {{ cat.label }}
                    </button>
                    <button
                      type="button"
                      @click="form.alertarMovimientoOnvif = !form.alertarMovimientoOnvif"
                      class="px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer"
                      :class="form.alertarMovimientoOnvif
                        ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                        : 'bg-zinc-950 text-zinc-400 border-white/10 hover:text-zinc-200'"
                    >
                      Movimiento ONVIF
                    </button>
                  </div>
                </div>

                <!-- Switches de calidad -->
                <div class="space-y-2.5 pt-2 border-t border-white/5">
                  <label class="flex items-start justify-between gap-3 cursor-pointer">
                    <div>
                      <span class="text-xs font-bold text-indigo-300 block">Esperar filtro Gemini (anti-falsas alarmas)</span>
                      <span class="text-[10px] text-zinc-400">Espera hasta 6s al veredicto de Gemini antes de notificar para descartar sombras o ruido.</span>
                    </div>
                    <input v-model="form.esperarGemini" type="checkbox" class="w-4 h-4 accent-indigo-500 mt-0.5 cursor-pointer shrink-0" />
                  </label>

                  <label class="flex items-start justify-between gap-3 cursor-pointer">
                    <div>
                      <span class="text-xs font-bold text-teal-300 block">Dibujar recuadros (BBox) en la foto</span>
                      <span class="text-[10px] text-zinc-400">Agrega contornos vectoriales y porcentaje sobre la imagen enviada a Telegram.</span>
                    </div>
                    <input v-model="form.dibujarBbox" type="checkbox" class="w-4 h-4 accent-teal-500 mt-0.5 cursor-pointer shrink-0" />
                  </label>
                </div>

                <!-- Confianza mínima y cooldown -->
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/5">
                  <div>
                    <div class="flex justify-between text-[11px] text-zinc-400 mb-1">
                      <span>Confianza mínima YOLO</span>
                      <span class="font-mono font-bold text-teal-300">{{ Math.round(form.confianzaMin * 100) }}%</span>
                    </div>
                    <input
                      v-model.number="form.confianzaMin"
                      type="range"
                      min="0.35"
                      max="0.90"
                      step="0.05"
                      class="w-full accent-teal-500"
                    />
                  </div>

                  <div>
                    <label class="block text-[11px] text-zinc-400 mb-1">Enfriamiento (cooldown) por cámara</label>
                    <select
                      v-model.number="form.cooldownSeg"
                      class="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-teal-500/50"
                    >
                      <option :value="15">15 segundos</option>
                      <option :value="30">30 segundos</option>
                      <option :value="45">45 segundos</option>
                      <option :value="60">1 minuto</option>
                      <option :value="120">2 minutos</option>
                      <option :value="300">5 minutos</option>
                    </select>
                  </div>
                </div>

                <!-- Toggles por cámara -->
                <div v-if="config.cameras.length > 0" class="pt-2 border-t border-white/5">
                  <span class="block text-[11px] font-semibold text-zinc-400 mb-2">Alertas por cámara</span>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    <label
                      v-for="cam in config.cameras"
                      :key="cam.id"
                      class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-zinc-950/80 border border-white/5 cursor-pointer"
                    >
                      <span class="text-xs text-zinc-200 truncate">{{ cam.nombre }}</span>
                      <input
                        type="checkbox"
                        :checked="!mutedCameraIds[String(cam.id)]"
                        @change="toggleCameraMute(String(cam.id))"
                        class="w-4 h-4 accent-teal-500 cursor-pointer shrink-0"
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div class="flex justify-end pt-2 border-t border-white/5">
                <button
                  type="button"
                  @click="savePreferences"
                  :disabled="saving"
                  class="px-4 py-2 rounded-xl text-xs font-bold bg-teal-500 hover:bg-teal-400 text-zinc-950 transition cursor-pointer disabled:opacity-50"
                >
                  {{ saving ? 'Guardando...' : 'Guardar preferencias' }}
                </button>
              </div>
            </div>

            <!-- Guía rápida de comandos -->
            <div class="bg-zinc-900/40 border border-white/5 rounded-2xl p-3.5 text-[11px] text-zinc-400 space-y-1">
              <span class="text-[10px] font-black uppercase tracking-wider text-zinc-300 block mb-1">Comandos disponibles en Telegram</span>
              <p><code class="text-sky-300">/captura</code> foto en vivo · <code class="text-sky-300">/clip</code> video 8s · <code class="text-sky-300">/ptz</code> mover cámara</p>
              <p><code class="text-sky-300">/camaras</code> estado · <code class="text-sky-300">/estado</code> salud DVR · <code class="text-sky-300">/ultimos</code> detecciones</p>
              <p><code class="text-sky-300">/resumen</code> informe IA · <code class="text-sky-300">/prediccion</code> pico mañana · <code class="text-sky-300">/preguntar</code> chat IA</p>
            </div>
          </template>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { http } from '../api/http'

defineEmits(['close'])

const loading = ref(true)
const saving = ref(false)
const generatingCode = ref(false)
const testing = ref(false)
const unlinking = ref(false)
const copied = ref(false)
const feedback = ref(null)
const config = ref(null)

const linkCode = ref(null)
const linkExpiresAtMs = ref(0)
const nowMs = ref(Date.now())
let timer = null

const categoryOptions = [
  { value: 'persona', label: 'Personas', activeClass: 'bg-teal-500/20 text-teal-300 border-teal-500/40' },
  { value: 'vehiculo', label: 'Vehículos', activeClass: 'bg-purple-500/20 text-purple-300 border-purple-500/40' },
  { value: 'animal', label: 'Animales', activeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/40' },
  { value: 'otro', label: 'Otros', activeClass: 'bg-zinc-700 text-zinc-100 border-zinc-500/40' },
]

const form = ref({
  habilitado: true,
  categorias: ['persona'],
  alertarMovimientoOnvif: false,
  esperarGemini: true,
  dibujarBbox: true,
  confianzaMin: 0.6,
  cooldownSeg: 45,
})

const mutedCameraIds = ref({})

const remainingSeconds = computed(() => {
  if (!linkExpiresAtMs.value) return 0
  return Math.max(0, Math.floor((linkExpiresAtMs.value - nowMs.value) / 1000))
})

const formattedCountdown = computed(() => {
  const s = remainingSeconds.value
  const mm = String(Math.floor(s / 60)).padStart(2, '0')
  const ss = String(s % 60).padStart(2, '0')
  return `${mm}:${ss}`
})

const applyConfig = (data) => {
  config.value = data
  form.value = {
    habilitado: Boolean(data.habilitado),
    categorias: Array.isArray(data.categorias) && data.categorias.length > 0 ? [...data.categorias] : ['persona'],
    alertarMovimientoOnvif: Boolean(data.alertarMovimientoOnvif),
    esperarGemini: Boolean(data.esperarGemini),
    dibujarBbox: Boolean(data.dibujarBbox),
    confianzaMin: Number(data.confianzaMin ?? 0.6),
    cooldownSeg: Number(data.cooldownSeg || 45),
  }
  const muted = {}
  for (const cam of data.cameras || []) {
    if (cam.muted) muted[String(cam.id)] = true
  }
  mutedCameraIds.value = muted
  if (data.linkCode && data.linkCodeExpiresAt) {
    linkCode.value = data.linkCode
    linkExpiresAtMs.value = new Date(data.linkCodeExpiresAt).getTime()
  } else {
    linkCode.value = null
    linkExpiresAtMs.value = 0
  }
}

const loadConfig = async () => {
  loading.value = true
  try {
    const res = await http.get('/telegram/mi-config')
    applyConfig(res.data)
  } catch (err) {
    feedback.value = {
      type: 'error',
      message: err.response?.data?.message || 'No se pudo cargar la configuración de Telegram',
    }
  } finally {
    loading.value = false
  }
}

const generateCode = async () => {
  generatingCode.value = true
  feedback.value = null
  try {
    const res = await http.post('/telegram/generar-codigo')
    linkCode.value = res.data.code
    linkExpiresAtMs.value = new Date(res.data.expiresAt).getTime()
    copied.value = false
  } catch (err) {
    feedback.value = { type: 'error', message: err.response?.data?.message || 'Error generando código' }
  } finally {
    generatingCode.value = false
  }
}

const copyLinkCommand = async () => {
  if (!linkCode.value) return
  try {
    await navigator.clipboard.writeText(`/vincular ${linkCode.value}`)
    copied.value = true
    setTimeout(() => (copied.value = false), 2000)
  } catch {}
}

const toggleCategory = (val) => {
  const list = form.value.categorias
  if (list.includes(val)) {
    if (list.length > 1) {
      form.value.categorias = list.filter((c) => c !== val)
    }
  } else {
    form.value.categorias = [...list, val]
  }
}

const toggleCameraMute = (camId) => {
  mutedCameraIds.value[camId] = !mutedCameraIds.value[camId]
}

const savePreferences = async () => {
  saving.value = true
  feedback.value = null
  try {
    const camarasSilenciadas = {}
    for (const [camId, isMuted] of Object.entries(mutedCameraIds.value)) {
      if (isMuted) camarasSilenciadas[camId] = true
    }
    const res = await http.patch('/telegram/mi-config', {
      habilitado: form.value.habilitado,
      categorias: form.value.categorias,
      alertarMovimientoOnvif: form.value.alertarMovimientoOnvif,
      esperarGemini: form.value.esperarGemini,
      dibujarBbox: form.value.dibujarBbox,
      confianzaMin: Number(form.value.confianzaMin),
      cooldownSeg: Number(form.value.cooldownSeg),
      camarasSilenciadas,
      limpiarSilencioGlobal: form.value.habilitado,
    })
    applyConfig(res.data)
    feedback.value = { type: 'success', message: 'Preferencias de Telegram guardadas correctamente.' }
  } catch (err) {
    feedback.value = { type: 'error', message: err.response?.data?.message || 'Error guardando preferencias' }
  } finally {
    saving.value = false
  }
}

const sendTest = async () => {
  testing.value = true
  feedback.value = null
  try {
    const res = await http.post('/telegram/probar')
    feedback.value = res.data?.sent
      ? { type: 'success', message: 'Alerta de prueba enviada a tu Telegram.' }
      : { type: 'error', message: 'No se pudo entregar el mensaje de prueba.' }
  } catch (err) {
    feedback.value = { type: 'error', message: err.response?.data?.message || 'Error enviando prueba' }
  } finally {
    testing.value = false
  }
}

const unlink = async () => {
  if (!confirm('¿Desvincular tu cuenta de este chat de Telegram?')) return
  unlinking.value = true
  feedback.value = null
  try {
    await http.post('/telegram/desvincular')
    await loadConfig()
    feedback.value = { type: 'success', message: 'Cuenta desvinculada de Telegram.' }
  } catch (err) {
    feedback.value = { type: 'error', message: err.response?.data?.message || 'Error desvinculando cuenta' }
  } finally {
    unlinking.value = false
  }
}

onMounted(() => {
  loadConfig()
  timer = setInterval(() => {
    nowMs.value = Date.now()
  }, 1000)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>
