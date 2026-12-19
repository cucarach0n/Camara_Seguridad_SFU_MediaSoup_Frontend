<template>
  <div class="w-full max-w-7xl animate-[fade-in_0.5s_ease-out] pb-8">
    <!-- Cabecera + Pestañas Superiores -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
      <div class="flex items-center gap-3">
        <div class="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg shadow-lg shadow-indigo-500/20">
          <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
        </div>
        <div>
          <h2 class="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-zinc-400">Administración Global</h2>
          <p class="text-xs text-zinc-500 font-medium">Seguimiento de postprocesamiento IA, usuarios, gateways y logs del servidor</p>
        </div>
      </div>

      <!-- Barra de Pestañas Superiores -->
      <div class="inline-flex flex-wrap items-center gap-1.5 bg-zinc-900/70 backdrop-blur-md border border-white/10 p-1.5 rounded-2xl shadow-xl">
        <button
          type="button"
          @click="activeTab = 'postproceso'"
          class="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2"
          :class="activeTab === 'postproceso'
            ? 'bg-gradient-to-r from-teal-500/20 to-indigo-500/20 text-teal-300 border border-teal-500/40 shadow-inner'
            : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'"
        >
          <span
            v-if="postprocesoSummary && postprocesoSummary.enProceso > 0"
            class="w-2 h-2 rounded-full bg-cyan-400 animate-ping"
          ></span>
          <span>Postproceso IA</span>
          <span
            v-if="postprocesoSummary"
            class="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border"
            :class="postprocesoSummary.pendientesPorProcesar > 0
              ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
              : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'"
          >
            {{ postprocesoSummary.porcentajeCompletado.toFixed(0) }}%
          </span>
        </button>

        <button
          type="button"
          @click="activeTab = 'gestion'"
          class="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2"
          :class="activeTab === 'gestion'
            ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 shadow-inner'
            : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'"
        >
          <span>Usuarios y Gateways</span>
          <span class="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-zinc-800 text-zinc-400">
            {{ usuarios.length }}/{{ gateways.length }}
          </span>
        </button>

        <button
          type="button"
          @click="activeTab = 'salud-dvr'"
          class="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2"
          :class="activeTab === 'salud-dvr'
            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-inner'
            : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'"
        >
          <span>Salud DVR</span>
          <span
            v-if="dvrHealthSummary"
            class="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border"
            :class="dvrHealthSummary.globalSlaPercent >= 99.5
              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
              : 'bg-amber-500/15 text-amber-300 border-amber-500/30'"
          >
            {{ dvrHealthSummary.globalSlaPercent.toFixed(1) }}%
          </span>
        </button>

        <button
          type="button"
          @click="activeTab = 'logs'"
          class="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2"
          :class="activeTab === 'logs'
            ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-inner'
            : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'"
        >
          <span>Logs del Sistema</span>
        </button>
      </div>
    </div>

    <!-- TAB 1: MONITOR DE POSTPROCESAMIENTO IA -->
    <div v-show="activeTab === 'postproceso'">
      <PostprocesoMonitor
        :active="activeTab === 'postproceso'"
        @stats-updated="postprocesoSummary = $event"
      />
    </div>

    <!-- TAB: SALUD DVR (Fase 4) -->
    <div v-show="activeTab === 'salud-dvr'">
      <DvrHealthMonitor
        :active="activeTab === 'salud-dvr'"
        @summary-updated="dvrHealthSummary = $event"
      />
    </div>

    <!-- TAB 2: USUARIOS Y GATEWAYS -->
    <div v-show="activeTab === 'gestion'" class="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <!-- PANEL DE USUARIOS -->
      <div class="bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-3xl p-6 xl:p-8 shadow-2xl flex flex-col transition-all duration-300 hover:border-white/10 hover:shadow-indigo-500/10">
        <h3 class="text-xl font-bold mb-6 text-indigo-400 flex items-center gap-2">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
          Gestión de Usuarios
        </h3>
        
        <form @submit.prevent="crearUsuario" class="mb-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="sm:col-span-2">
            <input v-model="formUser.username" placeholder="Username" required class="w-full bg-zinc-950/50 border border-zinc-800 rounded-xl px-4 py-3 text-white placeholder-zinc-600 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all">
          </div>
          <input v-model="formUser.password" type="password" placeholder="Contraseña (mín 6)" required class="w-full bg-zinc-950/50 border border-zinc-800 rounded-xl px-4 py-3 text-white placeholder-zinc-600 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all">
          <div class="relative">
            <select v-model="formUser.rol" class="w-full appearance-none bg-zinc-950/50 border border-zinc-800 rounded-xl px-4 py-3 text-white outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all">
              <option value="USER">Rol: USER</option>
              <option value="ADMIN">Rol: ADMIN</option>
            </select>
            <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-zinc-500">
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
            </div>
          </div>
          <button type="submit" :disabled="loadingUser" class="sm:col-span-2 relative group overflow-hidden bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3.5 rounded-xl shadow-[0_0_15px_rgba(79,70,229,0.2)] hover:shadow-[0_0_25px_rgba(79,70,229,0.4)] transition-all duration-300 transform active:scale-95 disabled:opacity-50">
            <div class="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></div>
            <span class="relative">{{ loadingUser ? 'Creando...' : 'Crear Usuario' }}</span>
          </button>
        </form>

        <div class="flex-grow overflow-y-auto pr-2 custom-scrollbar">
          <ul class="space-y-3">
            <li v-for="u in usuarios" :key="u.id" class="flex justify-between items-center p-4 bg-zinc-950/50 rounded-xl border border-white/5 hover:border-indigo-500/30 transition-colors group">
              <span class="font-medium text-zinc-200 group-hover:text-white transition-colors">{{ u.username }}</span>
              <span class="text-xs font-bold px-3 py-1 rounded-full tracking-wider" :class="u.rol === 'ADMIN' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' : 'bg-zinc-800 text-zinc-400 border border-zinc-700'">{{ u.rol }}</span>
            </li>
          </ul>
        </div>
      </div>

      <!-- PANEL DE GATEWAYS -->
      <div class="bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-3xl p-6 xl:p-8 shadow-2xl flex flex-col transition-all duration-300 hover:border-white/10 hover:shadow-cyan-500/10">
        <h3 class="text-xl font-bold mb-6 text-cyan-400 flex items-center gap-2">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
          Gateways RTSP Locales
        </h3>
        
        <form @submit.prevent="registrarGateway" class="mb-8 flex flex-col gap-4">
          <div class="flex flex-col gap-4">
            <input v-model="formGw.identificador" placeholder="ID del Gateway (ej. gateway-001)" required class="w-full bg-zinc-950/50 border border-zinc-800 rounded-xl px-4 py-3 text-white placeholder-zinc-600 outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all">
            <input v-model="formGw.nombre" placeholder="Nombre (ej. Nodo Oficina Principal)" required class="w-full bg-zinc-950/50 border border-zinc-800 rounded-xl px-4 py-3 text-white placeholder-zinc-600 outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all">
          </div>
          <div class="relative">
            <select v-model="formGw.user_id" required class="w-full appearance-none bg-zinc-950/50 border border-zinc-800 rounded-xl px-4 py-3 text-white outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all" :class="{'text-zinc-500': formGw.user_id === ''}">
              <option value="" disabled>Seleccionar Dueño del Gateway...</option>
              <option v-for="u in usuarios" :key="u.id" :value="u.id">{{ u.username }}</option>
            </select>
            <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-zinc-500">
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
            </div>
          </div>
          <button type="submit" :disabled="loadingGw" class="relative group overflow-hidden bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3.5 rounded-xl shadow-[0_0_15px_rgba(8,145,178,0.2)] hover:shadow-[0_0_25px_rgba(8,145,178,0.4)] transition-all duration-300 transform active:scale-95 disabled:opacity-50">
            <div class="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></div>
            <span class="relative">{{ loadingGw ? 'Registrando...' : 'Registrar Gateway' }}</span>
          </button>
        </form>

        <div class="flex-grow overflow-y-auto pr-2 custom-scrollbar">
          <ul class="space-y-3">
            <li v-for="gw in gateways" :key="gw.id" class="flex justify-between items-center p-4 bg-zinc-950/50 rounded-xl border border-white/5 hover:border-cyan-500/30 transition-colors group">
              <div>
                <span class="block font-bold text-zinc-200 group-hover:text-white transition-colors">{{ gw.nombre }}</span>
                <span class="text-[11px] text-zinc-500 font-mono mt-0.5 block">{{ gw.identificador }} • Dueño: {{ gw.usuario?.username }}</span>
              </div>
              <div class="flex items-center gap-4">
                <div class="flex items-center gap-2">
                  <span class="relative flex h-3 w-3">
                    <span v-if="gw.conectado" class="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span class="relative inline-flex rounded-full h-3 w-3" :class="gw.conectado ? 'bg-green-500' : 'bg-zinc-600'"></span>
                  </span>
                  <span :class="gw.conectado ? 'text-green-400' : 'text-zinc-500'" class="text-xs font-bold uppercase tracking-wider">
                    {{ gw.conectado ? 'Online' : 'Offline' }}
                  </span>
                </div>
                <button @click="eliminarGateway(gw.id)" class="w-8 h-8 flex items-center justify-center bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white rounded-lg transition-all border border-red-500/20 hover:border-transparent" title="Eliminar Gateway">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                </button>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <!-- TAB 3: PANEL DE LOGS -->
    <div v-show="activeTab === 'logs'" class="bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-3xl p-6 xl:p-8 shadow-2xl flex flex-col transition-all duration-300 hover:border-white/10 hover:shadow-purple-500/10">
      <div class="flex flex-wrap justify-between items-center gap-3 mb-6">
        <h3 class="text-xl font-bold text-purple-400 flex items-center gap-2">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
          Logs del Sistema
        </h3>
        <div class="flex flex-wrap items-center gap-2">
          <div class="flex bg-zinc-950/70 border border-white/10 rounded-xl p-0.5 text-xs">
            <button
              v-for="orig in logOriginFilters"
              :key="orig"
              type="button"
              @click="selectedLogOrigin = orig"
              class="px-2.5 py-1 rounded-lg font-semibold transition cursor-pointer"
              :class="selectedLogOrigin === orig ? 'bg-purple-500/20 text-purple-300' : 'text-zinc-400 hover:text-zinc-200'"
            >
              {{ orig }}
            </button>
          </div>
          <button @click="fetchLogs" class="flex items-center gap-2 px-4 py-2 bg-purple-500/10 text-purple-400 hover:bg-purple-500 hover:text-white rounded-xl transition-all border border-purple-500/20 hover:border-transparent text-sm font-bold cursor-pointer">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
            Actualizar
          </button>
        </div>
      </div>

      <div class="overflow-x-auto custom-scrollbar">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="border-b border-white/10 text-zinc-500 text-sm uppercase tracking-wider">
              <th class="py-3 px-4 font-bold">Fecha</th>
              <th class="py-3 px-4 font-bold">Tipo</th>
              <th class="py-3 px-4 font-bold">Origen</th>
              <th class="py-3 px-4 font-bold">Cámara</th>
              <th class="py-3 px-4 font-bold">Mensaje</th>
              <th class="py-3 px-4 font-bold text-right">Detalle</th>
            </tr>
          </thead>
          <tbody class="text-sm">
            <template v-for="log in filteredLogs" :key="log.id">
              <tr class="border-b border-white/5 hover:bg-white/5 transition-colors group">
                <td class="py-3 px-4 text-zinc-400 whitespace-nowrap">{{ formatearFecha(log.creado_en) }}</td>
                <td class="py-3 px-4">
                  <span :class="{
                    'bg-blue-500/20 text-blue-400 border-blue-500/30': log.tipo === 'INFO',
                    'bg-yellow-500/20 text-yellow-400 border-yellow-500/30': log.tipo === 'WARNING',
                    'bg-red-500/20 text-red-400 border-red-500/30': log.tipo === 'ERROR'
                  }" class="px-2.5 py-1 rounded-md text-xs font-bold border tracking-wide">
                    {{ log.tipo }}
                  </span>
                </td>
                <td class="py-3 px-4 font-medium text-zinc-300">{{ log.origen }}</td>
                <td class="py-3 px-4 font-mono text-zinc-500 text-xs">{{ log.camara_id || '-' }}</td>
                <td class="py-3 px-4 text-zinc-300 min-w-[300px]">{{ log.mensaje }}</td>
                <td class="py-3 px-4 text-right whitespace-nowrap">
                  <button
                    v-if="log.detalles"
                    @click="toggleLogDetails(log.id)"
                    class="px-2.5 py-1 text-xs font-semibold rounded-lg border transition-all"
                    :class="expandedLogId === log.id
                      ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                      : 'bg-zinc-800/70 text-zinc-300 border-white/10 hover:border-purple-500/40 hover:text-purple-300'"
                  >
                    {{ expandedLogId === log.id ? 'Ocultar' : 'Ver detalle' }}
                  </button>
                  <span v-else class="text-zinc-600 text-xs">-</span>
                </td>
              </tr>
              <tr v-if="expandedLogId === log.id && log.detalles" class="border-b border-white/5 bg-zinc-950/70">
                <td colspan="6" class="px-4 py-3">
                  <pre class="text-xs font-mono text-zinc-300 whitespace-pre-wrap break-words max-h-64 overflow-y-auto custom-scrollbar p-3 rounded-xl bg-black/40 border border-white/5">{{ formatearDetalles(log.detalles) }}</pre>
                </td>
              </tr>
            </template>
            <tr v-if="filteredLogs.length === 0">
              <td colspan="6" class="py-8 text-center text-zinc-500">No hay logs registrados para este filtro.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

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

<script setup>
import { ref, computed, onMounted } from 'vue'
import { http } from '../api/http'
import PostprocesoMonitor from '../components/PostprocesoMonitor.vue'
import DvrHealthMonitor from '../components/DvrHealthMonitor.vue'

const activeTab = ref('postproceso')
const postprocesoSummary = ref(null)
const dvrHealthSummary = ref(null)

const usuarios = ref([])
const gateways = ref([])
const logs = ref([])
const expandedLogId = ref(null)
const logOriginFilters = ['Todos', 'POSTPROCESO', 'IA', 'DVR', 'DVR_AUDIT', 'DVR_EDGE', 'DVR_STATE']
const selectedLogOrigin = ref('Todos')

const filteredLogs = computed(() => {
  if (selectedLogOrigin.value === 'Todos') return logs.value
  return logs.value.filter((l) => String(l.origen || '').toUpperCase() === selectedLogOrigin.value)
})

const toggleLogDetails = (id) => {
  expandedLogId.value = expandedLogId.value === id ? null : id
}

const formatearDetalles = (raw) => {
  if (!raw) return ''
  try {
    return JSON.stringify(JSON.parse(raw), null, 2)
  } catch {
    return String(raw)
  }
}

const formUser = ref({ username: '', password: '', rol: 'USER' })
const formGw = ref({ identificador: '', nombre: '', user_id: '' })

const loadingUser = ref(false)
const loadingGw = ref(false)

const fetchData = async () => {
  try {
    const [uRes, gRes] = await Promise.all([
      http.get('/usuarios'),
      http.get('/gateways')
    ])
    usuarios.value = uRes.data
    gateways.value = gRes.data
  } catch (e) {
    console.error(e)
  }
}

const fetchLogs = async () => {
  try {
    const res = await http.get('/logs')
    logs.value = res.data
  } catch (e) {
    console.error('Error fetching logs:', e)
  }
}

const formatearFecha = (fechaStr) => {
  const d = new Date(fechaStr)
  return d.toLocaleString()
}

onMounted(() => {
  fetchData()
  fetchLogs()
})

const crearUsuario = async () => {
  loadingUser.value = true
  try {
    await http.post('/usuarios', formUser.value)
    formUser.value = { username: '', password: '', rol: 'USER' }
    await fetchData()
  } catch (e) {
    alert(e.response?.data?.message || 'Error al crear usuario')
  } finally {
    loadingUser.value = false
  }
}

const registrarGateway = async () => {
  loadingGw.value = true
  try {
    await http.post('/gateways', formGw.value)
    formGw.value = { identificador: '', nombre: '', user_id: '' }
    await fetchData()
  } catch (e) {
    alert(e.response?.data?.message || 'Error al registrar gateway')
  } finally {
    loadingGw.value = false
  }
}

const eliminarGateway = async (id) => {
  if (!confirm('¿Estás seguro de que deseas eliminar este Gateway?')) return
  try {
    await http.delete(`/gateways/${id}`)
    await fetchData()
  } catch (e) {
    console.error(e)
  }
}
</script>
