<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end"
      @click.self="$emit('close')"
    >
      <div class="w-full sm:w-[460px] h-full bg-zinc-950 border-l border-white/10 shadow-2xl flex flex-col">
        <!-- Header -->
        <div class="px-4 py-3.5 border-b border-white/10 flex items-center justify-between gap-2 bg-zinc-900/70">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-teal-400 flex items-center justify-center shadow-lg shadow-indigo-500/20 shrink-0">
              <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
            </div>
            <div class="min-w-0">
              <h3 class="text-sm font-bold text-white truncate">Asistente IA de Seguridad</h3>
              <p class="text-[10px] font-mono text-zinc-400 truncate">
                Gemini ·
                <span v-if="usage" :class="usage.budgetExceeded ? 'text-red-400' : 'text-teal-300'">
                  S/ {{ usage.monthPen.toFixed(2) }} / S/ {{ usage.monthlyBudgetPen.toFixed(0) }}
                </span>
                <span v-else>Cargando cuota...</span>
              </p>
            </div>
          </div>

          <div class="flex items-center gap-1.5">
            <button
              v-if="messages.length > 0"
              type="button"
              @click="clearChat"
              class="px-2 py-1 rounded-lg text-[11px] font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-300 cursor-pointer"
              title="Limpiar conversación"
            >
              Limpiar
            </button>
            <button
              type="button"
              @click="$emit('close')"
              class="w-8 h-8 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center cursor-pointer"
              title="Cerrar"
            >
              ✕
            </button>
          </div>
        </div>

        <!-- Mensajes -->
        <div ref="scrollBox" class="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
          <!-- Estado inicial + Chips rápidos -->
          <div v-if="messages.length === 0" class="py-6 space-y-4">
            <div class="bg-zinc-900/60 border border-white/5 rounded-2xl p-4 text-xs text-zinc-300 leading-relaxed">
              Pregúntame sobre el <strong class="text-white">resumen diario</strong>, horarios de visitas, alertas de riesgo, estadísticas por cámara o cualquier evento detectado por tus cámaras.
            </div>
            <div class="space-y-1.5">
              <span class="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Consultas rápidas</span>
              <div class="flex flex-wrap gap-1.5">
                <button
                  v-for="q in quickPrompts"
                  :key="q"
                  type="button"
                  @click="sendQuickPrompt(q)"
                  :disabled="sending"
                  class="text-left px-3 py-1.5 rounded-xl text-xs font-medium bg-zinc-900 hover:bg-indigo-500/20 text-zinc-300 hover:text-indigo-200 border border-white/10 hover:border-indigo-400/30 transition cursor-pointer"
                >
                  {{ q }}
                </button>
              </div>
            </div>
          </div>

          <!-- Historial -->
          <div
            v-for="(msg, idx) in messages"
            :key="idx"
            class="flex flex-col gap-1.5"
            :class="msg.role === 'user' ? 'items-end' : 'items-start'"
          >
            <div
              class="max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed"
              :class="msg.role === 'user'
                ? 'bg-indigo-600/90 text-white rounded-br-sm whitespace-pre-wrap'
                : msg.error
                  ? 'bg-red-950/60 border border-red-500/30 text-red-200 rounded-bl-sm whitespace-pre-wrap'
                  : 'bg-zinc-900 border border-white/10 text-zinc-200 rounded-bl-sm'"
            >
              <div v-if="msg.attachedLabel" class="mb-1.5 text-[10px] font-mono text-indigo-200/90 flex items-center gap-1">
                <span>📎 {{ msg.attachedLabel }}</span>
              </div>
              <div v-if="msg.role === 'model' && !msg.error" v-html="renderSafeMarkdown(msg.text)"></div>
              <template v-else>{{ msg.text }}</template>
            </div>

            <!-- Metadatos sutiles del turno -->
            <span v-if="msg.role === 'model' && msg.meta" class="text-[10px] font-mono text-zinc-500 px-1">
              {{ msg.meta }}
            </span>

            <!-- Tarjetas clicables de eventos citados -->
            <div
              v-if="msg.role === 'model' && msg.references && msg.references.length > 0"
              class="w-full space-y-1.5 mt-1"
            >
              <div
                v-for="refItem in msg.references"
                :key="refItem.id"
                class="bg-zinc-900/90 border border-white/10 rounded-xl p-2 flex items-center gap-2.5"
              >
                <img
                  v-if="refItem.tieneImagen"
                  :src="getImageUrl(refItem.id)"
                  alt="Evento"
                  class="w-14 h-10 rounded-lg object-cover bg-black border border-white/10 shrink-0"
                />
                <div class="min-w-0 flex-1 leading-tight">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span class="text-[11px] font-bold text-white">#{{ refItem.id }} · {{ refItem.camara }}</span>
                    <span
                      v-if="refItem.riesgo"
                      class="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded border"
                      :class="getRiskClass(refItem.riesgo)"
                    >
                      {{ refItem.riesgo }}
                    </span>
                  </div>
                  <p class="text-[10px] font-mono text-zinc-400 truncate mt-0.5">{{ refItem.fechaHora }}</p>
                  <p v-if="refItem.resumen" class="text-[10px] text-zinc-300 truncate mt-0.5">{{ refItem.resumen }}</p>
                </div>
                <div class="flex flex-col gap-1 shrink-0">
                  <button
                    v-if="refItem.grabacionId"
                    type="button"
                    @click="goToVideo(refItem)"
                    class="px-2 py-1 rounded-lg text-[10px] font-bold bg-teal-500/20 hover:bg-teal-500/30 text-teal-300 border border-teal-500/30 cursor-pointer"
                  >
                    Video
                  </button>
                  <button
                    v-if="refItem.tieneImagen"
                    type="button"
                    @click="$emit('open-detection', refItem.id)"
                    class="px-2 py-1 rounded-lg text-[10px] font-bold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-white/10 cursor-pointer"
                  >
                    Foto
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Indicador de escritura -->
          <div v-if="sending" class="flex items-center gap-2 text-xs text-indigo-300 px-2">
            <svg class="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Consultando eventos y analizando con Gemini...
          </div>
        </div>

        <!-- Foto adjunta opcional (desde Lightbox) -->
        <div
          v-if="attachedDetection"
          class="mx-3 mb-2 px-3 py-2 rounded-xl bg-indigo-500/10 border border-indigo-400/30 flex items-center justify-between gap-2"
        >
          <div class="flex items-center gap-2 min-w-0">
            <img
              :src="getImageUrl(attachedDetection.id)"
              alt="Adjunto"
              class="w-10 h-7 rounded object-cover border border-white/10 bg-black shrink-0"
            />
            <div class="min-w-0 leading-tight">
              <span class="text-[11px] font-bold text-indigo-200 block truncate">
                Foto adjunta #{{ attachedDetection.id }}
              </span>
              <span class="text-[10px] text-zinc-400 block truncate">
                {{ attachedDetection.transmision_nombre || 'Cámara' }}
              </span>
            </div>
          </div>
          <button
            type="button"
            @click="$emit('clear-attachment')"
            class="text-zinc-400 hover:text-white text-xs px-1.5 py-0.5 cursor-pointer"
            title="Quitar foto adjunta"
          >
            ✕
          </button>
        </div>

        <!-- Input -->
        <form @submit.prevent="sendMessage" class="p-3 border-t border-white/10 bg-zinc-900/60 flex gap-2">
          <input
            v-model="draft"
            type="text"
            :disabled="sending"
            placeholder="Pregunta sobre tus cámaras o el resumen del día..."
            class="flex-1 bg-zinc-950 border border-white/10 focus:border-indigo-400/50 rounded-xl px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none"
          />
          <button
            type="submit"
            :disabled="sending || !draft.trim()"
            class="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-500 hover:bg-indigo-400 text-white transition cursor-pointer disabled:opacity-40"
          >
            Enviar
          </button>
        </form>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { http } from '../api/http'
import { useAuthStore } from '../stores/auth.store'
import { renderSafeMarkdown } from '../utils/safeMarkdown'

const props = defineProps({
  open: { type: Boolean, default: false },
  fechaContexto: { type: String, default: '' },
  attachedDetection: { type: Object, default: null },
})

const emit = defineEmits(['close', 'clear-attachment', 'open-detection', 'usage-updated'])

const router = useRouter()
const authStore = useAuthStore()

const messages = ref([])
const draft = ref('')
const sending = ref(false)
const usage = ref(null)
const scrollBox = ref(null)

const quickPrompts = [
  'Dame el resumen de seguridad de hoy',
  '¿Hubo alguna alerta de riesgo medio, alto o crítico?',
  '¿A qué horas se detectaron personas hoy?',
  'Estadísticas de actividad de los últimos 7 días',
]

const getImageUrl = (id) => {
  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000'
  return `${backendUrl}/api/detecciones/imagen/${id}?token=${authStore.token}`
}

const getRiskClass = (riesgo) => {
  if (riesgo === 'critico') return 'bg-red-500/20 text-red-300 border-red-500/40'
  if (riesgo === 'alto') return 'bg-orange-500/20 text-orange-300 border-orange-500/40'
  if (riesgo === 'medio') return 'bg-amber-500/20 text-amber-300 border-amber-500/40'
  return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
}

const fetchUsage = async () => {
  try {
    const res = await http.get('/gemini/uso')
    usage.value = res.data
    emit('usage-updated', res.data)
  } catch {}
}

const scrollToBottom = () => {
  nextTick(() => {
    if (scrollBox.value) {
      scrollBox.value.scrollTop = scrollBox.value.scrollHeight
    }
  })
}

const clearChat = () => {
  messages.value = []
}

const sendQuickPrompt = (q) => {
  draft.value = q
  sendMessage()
}

const sendMessage = async () => {
  const text = draft.value.trim()
  if (!text || sending.value) return

  const attached = props.attachedDetection
  const historyPayload = messages.value
    .filter((m) => !m.error)
    .slice(-10)
    .map((m) => ({ role: m.role, text: m.text }))

  messages.value.push({
    role: 'user',
    text,
    attachedLabel: attached ? `Foto #${attached.id} (${attached.transmision_nombre || 'Cámara'})` : null,
  })
  draft.value = ''
  sending.value = true
  scrollToBottom()

  try {
    const res = await http.post('/gemini/chat', {
      message: text,
      history: historyPayload,
      fechaContexto: props.fechaContexto || undefined,
      deteccionId: attached?.id || undefined,
    })

    if (attached) {
      emit('clear-attachment')
    }

    const d = res.data
    messages.value.push({
      role: 'model',
      text: d.reply || 'Sin respuesta.',
      references: Array.isArray(d.references) ? d.references : [],
      meta: `${d.modelo || 'gemini'} · S/ ${Number(d.costo_pen || 0).toFixed(4)} · ${((d.latencia_ms || 0) / 1000).toFixed(1)}s`,
    })
    fetchUsage()
  } catch (err) {
    messages.value.push({
      role: 'model',
      error: true,
      text: err.response?.data?.message || 'No se pudo completar la consulta con Gemini.',
    })
  } finally {
    sending.value = false
    scrollToBottom()
  }
}

const goToVideo = (refItem) => {
  if (!refItem.grabacionId) return
  emit('close')
  router.push({
    path: '/grabaciones',
    query: {
      grabacionId: String(refItem.grabacionId),
      t: String(Math.max(0, Number(refItem.segundoOffset) || 0)),
    },
  })
}

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      fetchUsage()
      scrollToBottom()
    }
  },
)
</script>
