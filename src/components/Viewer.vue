<template>
  <div class="flex flex-col lg:flex-row gap-3 lg:gap-4 h-full lg:h-[calc(100vh-140px)] min-h-[520px] animate-[fade-in_0.5s_ease-out]">
    <!-- Panel Izquierdo Colapsable: Lista de Cámaras IP de Vigilancia -->
    <div
      v-show="showSidebar"
      class="w-full lg:w-72 xl:w-80 shrink-0 bg-zinc-900/40 backdrop-blur-xl p-4 rounded-2xl shadow-2xl border border-white/5 flex flex-col max-h-[420px] lg:max-h-none lg:h-full"
    >
      <div class="flex items-center justify-between mb-4 shrink-0">
        <h3 class="text-base font-black flex items-center gap-2 text-white">
          <span class="inline-block w-2.5 h-2.5 rounded-full bg-teal-500 shadow-[0_0_8px_rgba(20,184,166,0.8)] animate-pulse"></span>
          Nodos RTSP (LAN)
        </h3>
        <button
          type="button"
          @click="toggleSidebar"
          class="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          title="Ocultar panel de nodos para ampliar el muro"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7"></path></svg>
        </button>
      </div>
      
      <div class="space-y-3 flex-1 overflow-y-auto pr-2 custom-scrollbar">
        <div 
          v-for="cam in rtspCameras" 
          :key="cam.id" 
          class="bg-zinc-950/50 border border-white/5 p-4 rounded-2xl flex flex-col gap-3 transition-all duration-300 hover:border-teal-500/30 hover:bg-zinc-900/60 group"
        >
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5 flex-wrap">
                <p class="text-sm font-bold text-zinc-200 group-hover:text-white transition-colors truncate">{{ cam.name }}</p>
                <span v-if="cam.onvifHabilitado" class="px-1.5 py-0.5 text-[9px] font-bold uppercase rounded bg-amber-500/15 text-amber-300 border border-amber-500/25">ONVIF</span>
                <span v-if="cam.soportaPtz" class="px-1.5 py-0.5 text-[9px] font-bold uppercase rounded bg-purple-500/15 text-purple-300 border border-purple-500/25">PTZ</span>
                <span class="px-1.5 py-0.5 text-[9px] font-semibold rounded bg-zinc-800/90 text-zinc-300 border border-white/10" title="Calidad de video y grabación configurada">
                  {{ cam.videoConfig?.resolution === 0 ? 'Nativa' : `${cam.videoConfig?.resolution || 1080}p` }} · {{ cam.videoConfig?.fps || 20 }}fps
                </span>
                <span v-if="cam.aiConfig?.enabled" class="px-1.5 py-0.5 text-[9px] font-bold uppercase rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30" title="Detección YOLO activa en Gateway">IA</span>
                <span v-if="aiAlerts[cam.id]" class="px-1.5 py-0.5 text-[9px] font-black uppercase rounded bg-cyan-500/25 text-cyan-200 border border-cyan-400/40 animate-pulse">
                  {{ aiAlerts[cam.id].text }}
                </span>
                <span v-if="motionAlerts[cam.id]" class="px-1.5 py-0.5 text-[9px] font-black uppercase rounded bg-rose-500/25 text-rose-300 border border-rose-500/40 animate-pulse">MOVIMIENTO</span>
              </div>
              <p class="text-[10px] text-zinc-500 font-mono mt-0.5 truncate">
                {{ cam.id }}<span v-if="cam.modelo"> · {{ cam.fabricante }} {{ cam.modelo }}</span>
              </p>
            </div>
            <div class="flex flex-col items-end gap-1.5 shrink-0">
              <span 
                class="px-2.5 py-1 text-[9px] font-black rounded-lg tracking-widest flex items-center gap-1.5 shadow-sm"
                :class="cam.isLive ? 'bg-teal-500/20 text-teal-400 border border-teal-500/30 shadow-teal-500/10' : (cam.isOnline ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30 shadow-blue-500/10' : 'bg-zinc-800 text-zinc-500 border border-zinc-700')"
              >
                <span v-if="cam.isLive" class="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse"></span>
                <span v-else-if="cam.isOnline" class="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                {{ cam.isLive ? 'EN VIVO' : (cam.isOnline ? 'ONLINE' : 'OFFLINE') }}
              </span>
              <div class="flex items-center gap-1">
                <button
                  type="button"
                  @click="openQualityModal(cam)"
                  class="w-6 h-6 flex items-center justify-center bg-zinc-800/80 text-zinc-300 hover:bg-teal-500/20 hover:text-teal-300 rounded transition-colors border border-white/10 cursor-pointer"
                  title="Configurar Calidad e IA (YOLO)"
                >
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"></path></svg>
                </button>
                <button 
                  @click="promptDeleteCamera(cam)" 
                  class="w-6 h-6 flex items-center justify-center bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white rounded transition-colors border border-red-500/20 cursor-pointer" 
                  title="Eliminar Cámara RTSP"
                >
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                </button>
              </div>
            </div>
          </div>

          <!-- URL RTSP con botón de ojo para mostrar/ocultar -->
          <div v-if="cam.rtspUrl" class="flex items-center justify-between gap-2 bg-zinc-900/70 border border-white/5 rounded-xl px-2.5 py-1.5">
            <span
              class="text-[11px] font-mono text-zinc-400 min-w-0 flex-1"
              :class="visibleRtspUrls[cam.id] ? 'break-all select-all text-teal-300' : 'truncate'"
            >
              {{ visibleRtspUrls[cam.id] ? cam.rtspUrl : maskRtspUrl(cam.rtspUrl) }}
            </span>
            <button
              type="button"
              @click="toggleRtspVisibility(cam.id)"
              class="p-1 rounded-lg text-zinc-400 hover:text-teal-400 hover:bg-white/5 transition-colors shrink-0 cursor-pointer"
              :title="visibleRtspUrls[cam.id] ? 'Ocultar URL RTSP' : 'Ver URL RTSP completa'"
            >
              <!-- Ojo abierto (cuando está oculta) -->
              <svg v-if="!visibleRtspUrls[cam.id]" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
              </svg>
              <!-- Ojo tachado (cuando está visible) -->
              <svg v-else class="w-4 h-4 text-teal-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"></path>
              </svg>
            </button>
          </div>

          <div class="flex gap-2 mt-1">
            <button 
              v-if="!cam.isLive"
              @click="requestCameraStream(cam)" 
              :disabled="!cam.isOnline || loadingCameraIds.has(cam.id)"
              class="flex-1 py-2 px-3 text-xs font-bold rounded-xl transition-all duration-300 flex items-center justify-center gap-1.5"
              :class="(!cam.isOnline || loadingCameraIds.has(cam.id)) 
                    ? 'bg-zinc-800 text-zinc-500 border border-white/5 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20 active:scale-95'"
            >
              <svg v-if="loadingCameraIds.has(cam.id)" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              <svg v-else class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
              {{ loadingCameraIds.has(cam.id) ? 'Iniciando...' : 'Transmitir' }}
            </button>
            <button 
              v-if="cam.isLive" 
              @click="disconnectCamera(cam.id)" 
              class="flex-1 py-2 px-3 text-xs font-bold bg-rose-500 hover:bg-rose-400 text-zinc-950 rounded-xl shadow-lg shadow-rose-500/20 transition-all duration-300 active:scale-95 flex items-center justify-center gap-1.5"
            >
              <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z" clip-rule="evenodd"></path></svg>
              Apagar Transmisión
            </button>
          </div>
          
          <div class="mt-2 pt-3 border-t border-white/5 flex items-center justify-between text-xs">
            <span class="text-zinc-400 font-semibold flex items-center gap-1.5">
              <svg class="w-3.5 h-3.5 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"></path></svg>
              Auto-Grabación (DVR)
            </span>
            <button 
              @click="toggleGrabacion(cam)" 
              :disabled="cam.isToggling"
              class="w-10 h-5 rounded-full relative transition-all duration-300 border border-white/10"
              :class="[cam.grabacion_activa ? 'bg-teal-500 border-teal-500' : 'bg-zinc-700/50', cam.isToggling ? 'opacity-50 cursor-not-allowed' : 'hover:ring-2 ring-white/10']"
            >
              <span 
                class="absolute top-0.5 left-0.5 w-3.5 h-3.5 rounded-full shadow-sm transition-transform duration-300 flex items-center justify-center"
                :class="[cam.grabacion_activa ? 'translate-x-5 bg-zinc-950' : 'translate-x-0 bg-zinc-400', cam.isToggling ? 'bg-transparent' : '']"
              >
                <!-- Spinner SVG when loading -->
                <svg v-if="cam.isToggling" class="animate-spin w-3 h-3 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </span>
            </button>
          </div>

          <!-- Herramientas ONVIF (Fase 3: Snapshot, Sync Hora, Eventos, Reinicio) -->
          <div v-if="cam.onvifHabilitado" class="mt-1 pt-2.5 border-t border-white/5 grid grid-cols-4 gap-1.5">
            <button
              type="button"
              @click="takeSnapshot(cam)"
              :disabled="onvifBusy[cam.id]"
              class="py-1.5 px-1 rounded-lg bg-zinc-900/80 hover:bg-zinc-800 text-zinc-300 hover:text-teal-300 border border-white/5 text-[10px] font-semibold flex flex-col items-center gap-0.5 transition-colors disabled:opacity-50 cursor-pointer"
              title="Capturar Snapshot JPEG instantáneo"
            >
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
              Foto
            </button>
            <button
              type="button"
              @click="syncCameraTime(cam)"
              :disabled="onvifBusy[cam.id]"
              class="py-1.5 px-1 rounded-lg bg-zinc-900/80 hover:bg-zinc-800 text-zinc-300 hover:text-blue-300 border border-white/5 text-[10px] font-semibold flex flex-col items-center gap-0.5 transition-colors disabled:opacity-50 cursor-pointer"
              title="Sincronizar fecha y hora de la cámara"
            >
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              Hora
            </button>
            <button
              type="button"
              @click="toggleCameraMotion(cam)"
              :disabled="onvifBusy[cam.id]"
              class="py-1.5 px-1 rounded-lg border text-[10px] font-semibold flex flex-col items-center gap-0.5 transition-colors disabled:opacity-50 cursor-pointer"
              :class="motionEnabled[cam.id]
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                : 'bg-zinc-900/80 hover:bg-zinc-800 text-zinc-300 hover:text-amber-300 border-white/5'"
              title="Activar/desactivar alertas de movimiento ONVIF"
            >
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>
              Alertas
            </button>
            <button
              type="button"
              @click="promptRebootCamera(cam)"
              :disabled="onvifBusy[cam.id]"
              class="py-1.5 px-1 rounded-lg bg-zinc-900/80 hover:bg-red-500/20 text-zinc-300 hover:text-red-300 border border-white/5 hover:border-red-500/30 text-[10px] font-semibold flex flex-col items-center gap-0.5 transition-colors disabled:opacity-50 cursor-pointer"
              title="Reiniciar cámara IP por ONVIF"
            >
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
              Reiniciar
            </button>
          </div>
        </div>

        <div v-if="rtspCameras.length === 0" class="flex flex-col items-center justify-center py-10 text-zinc-500 text-xs border border-dashed border-white/10 rounded-2xl bg-zinc-950/30">
          <svg class="w-8 h-8 mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
          Buscando local gateways...
        </div>
      </div>
    </div>

    <!-- Panel Derecho: Grid de Transmisiones en Vivo -->
    <div
      ref="wallContainer"
      class="flex-1 min-w-0 flex flex-col h-full shadow-2xl border border-white/5 transition-all"
      :class="isWallFullscreen ? 'bg-zinc-950 p-3 rounded-none border-none' : 'bg-zinc-900/40 backdrop-blur-xl p-3 sm:p-4 rounded-2xl'"
    >
      <div class="flex flex-wrap items-center justify-between gap-2 mb-3 shrink-0">
        <div class="flex items-center gap-2.5">
          <button
            type="button"
            @click="toggleSidebar"
            v-if="!isWallFullscreen"
            class="px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors flex items-center gap-1.5 cursor-pointer"
            :class="showSidebar
              ? 'bg-zinc-800/80 border-white/10 text-zinc-300 hover:text-white'
              : 'bg-teal-500/15 border-teal-500/30 text-teal-300 hover:bg-teal-500/25'"
            :title="showSidebar ? 'Ocultar lista de cámaras' : 'Mostrar lista de cámaras'"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
            <span class="hidden sm:inline">{{ showSidebar ? 'Ocultar Nodos' : `Nodos (${rtspCameras.length})` }}</span>
          </button>

          <h2 class="text-lg sm:text-xl font-black text-white flex items-center gap-2">
            <svg class="w-5 h-5 text-zinc-400 hidden sm:block" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>
            Muro de Monitoreo
          </h2>
          <div class="px-2.5 py-1 bg-zinc-950/80 rounded-lg text-[11px] font-bold text-zinc-400 border border-white/5 shadow-inner">
            <span class="text-teal-400">{{ cameras.length }}</span> ACTIVAS
          </div>
          <!-- Indicador de Vista Foco PTZ en mosaicos de escritorio -->
          <div
            v-if="isPtzFocusMode && activePtzCam"
            class="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-purple-500/15 border border-purple-400/35 text-[11px] font-bold text-purple-200"
          >
            <span class="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse"></span>
            <span class="hidden sm:inline truncate max-w-[160px]">Foco PTZ · {{ activePtzCam.name }}</span>
            <button
              type="button"
              @click="closePtzPanel"
              class="px-2 py-0.5 rounded bg-purple-500/30 hover:bg-purple-500/50 text-white text-[10px] font-bold transition-colors cursor-pointer"
              title="Salir de vista foco PTZ y volver al mosaico"
            >
              Volver al mosaico
            </button>
          </div>
        </div>

        <!-- Selector de Mosaico + Cajas IA + Pantalla Completa del Muro -->
        <div class="flex items-center gap-2">
          <button
            type="button"
            @click="toggleAiBoxes"
            class="px-2.5 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            :class="showAiBoxes
              ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/25'
              : 'bg-zinc-800/80 border-white/10 text-zinc-400 hover:text-white'"
            :title="showAiBoxes ? 'Ocultar recuadros de detección IA (BBox)' : 'Mostrar recuadros de detección IA (BBox)'"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V6a2 2 0 012-2h2M4 16v2a2 2 0 002 2h2m8-16h2a2 2 0 012 2v2m-4 12h2a2 2 0 002-2v-2M9 12h6m-3-3v6"></path></svg>
            <span class="hidden sm:inline">Cajas IA</span>
          </button>

          <div class="flex gap-1 p-1 bg-zinc-950/70 border border-white/5 rounded-lg">
            <button
              v-for="opt in gridOptions"
              :key="opt.value"
              type="button"
              @click="setGridMode(opt.value)"
              class="px-2 py-1 rounded text-[11px] font-bold transition-colors cursor-pointer"
              :class="gridMode === opt.value ? 'bg-teal-500 text-zinc-950' : 'text-zinc-400 hover:text-white'"
              :title="opt.title"
            >{{ opt.label }}</button>
          </div>

          <button
            type="button"
            @click="toggleWallFullscreen"
            class="px-2.5 py-1.5 rounded-lg bg-zinc-800/80 hover:bg-zinc-700 text-zinc-200 border border-white/10 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            :title="isWallFullscreen ? 'Salir de pantalla completa' : 'Ver Muro en Pantalla Completa'"
          >
            <svg v-if="!isWallFullscreen" class="w-4 h-4 text-teal-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"></path></svg>
            <svg v-else class="w-4 h-4 text-rose-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 9V4H4m0 0l5 5M15 9V4h5m0 0l-5 5M9 15v5H4m0 0l5-5M15 15v5h5m0 0l-5-5"></path></svg>
            <span class="hidden sm:inline">{{ isWallFullscreen ? 'Salir' : 'Pantalla Completa' }}</span>
          </button>
        </div>
      </div>
      
      <div
        class="grid gap-3 flex-1 min-h-0 overflow-y-auto custom-scrollbar pr-1"
        :class="[
          gridColsClass,
          isSingleCameraView ? 'grid-rows-1' : 'content-start',
          isMobileViewport && activePtzCamId ? 'pb-[55dvh]' : '',
        ]"
      >
        <div
          v-for="cam in cameras"
          :key="cam.id"
          :id="'cam-tile-' + cam.id"
          @click="handleTileTap(cam.id)"
          class="@container bg-black overflow-hidden relative shadow-[0_0_15px_rgba(0,0,0,0.5)] group transition-all duration-300"
          :class="[
            isPtzFocusMode && String(activePtzCamId) !== String(cam.id) ? 'hidden' : '',
            String(pseudoFullscreenCamId) === String(cam.id)
              ? 'fixed inset-0 z-[60] w-screen h-dvh rounded-none ring-0'
              : String(fullscreenCamId) === String(cam.id)
                ? 'w-full h-full rounded-none ring-0'
                : (isSingleCameraView
                    ? 'w-full h-full min-h-[280px] rounded-2xl'
                    : 'aspect-video w-full rounded-2xl'),
            isTileFullscreen(cam.id)
              ? ''
              : (isPtzOpen(cam.id)
                  ? 'ring-2 ring-purple-500/70'
                  : 'ring-1 ring-white/10 hover:ring-teal-500/50'),
          ]"
        >
          <video
            :id="'video-' + cam.id"
            autoplay
            playsinline
            class="w-full h-full transition-all duration-300"
            :class="videoZoom[cam.id] ? 'object-contain' : 'object-cover'"
            @dblclick="handleVideoDblClick(cam.id)"
            @loadedmetadata="renderCameraOverlay(cam.id)"
            @volumechange="syncVideoVolumeState(cam.id)"
            @enterpictureinpicture="handleEnterPiP(cam.id)"
            @leavepictureinpicture="handleLeavePiP(cam.id)"
          ></video>

          <!-- Overlay Canvas para Bounding Boxes IA en tiempo real -->
          <canvas
            :id="'overlay-' + cam.id"
            class="absolute inset-0 w-full h-full pointer-events-none z-10"
          ></canvas>

          <!-- Banda Superior: Identidad de cámara + Indicadores pasivos -->
          <div class="absolute inset-x-0 top-0 p-2.5 sm:p-3 flex items-start justify-between gap-2 z-20 pointer-events-none">
            <div
              v-show="!geminiChatOpen[cam.id]"
              class="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-sm border border-white/10 max-w-[78%] shadow-md"
            >
              <span class="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)] animate-pulse shrink-0"></span>
              <span class="text-white font-bold text-xs sm:text-sm tracking-wide truncate">{{ cam.name }}</span>
            </div>

            <div class="flex items-center gap-1.5 shrink-0 ml-auto">
              <!-- Indicador pasivo de silencio cuando el HUD está oculto -->
              <span
                v-if="isCameraMuted(cam.id) && !isHudVisible(cam.id)"
                class="w-7 h-7 rounded-full bg-black/55 backdrop-blur-sm border border-rose-500/30 text-rose-400 flex items-center justify-center shadow"
                title="Cámara silenciada"
              >
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"></path>
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2"></path>
                </svg>
              </span>

              <!-- Indicador pasivo de eventos Gemini sin leer -->
              <span
                v-if="(geminiUnreadByCam[cam.id] || 0) > 0 && !geminiChatOpen[cam.id] && !isHudVisible(cam.id)"
                class="px-2 py-0.5 rounded-full bg-indigo-600/90 border border-indigo-300/40 text-white text-[10px] font-black shadow"
                title="Sucesos Gemini sin leer"
              >
                {{ geminiUnreadByCam[cam.id] > 99 ? '99+' : geminiUnreadByCam[cam.id] }}
              </span>

              <!-- Botón rápido de salida en Pseudo-Fullscreen (iOS Safari / móvil) -->
              <button
                v-if="String(pseudoFullscreenCamId) === String(cam.id)"
                type="button"
                @click.stop="exitPseudoFullscreen"
                class="pointer-events-auto px-3 py-1.5 rounded-full bg-black/70 hover:bg-black/90 text-white border border-white/20 text-xs font-bold flex items-center gap-1.5 shadow-lg cursor-pointer"
                title="Salir de pantalla completa"
              >
                <svg class="w-3.5 h-3.5 text-rose-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
                <span>Salir</span>
              </button>
            </div>
          </div>

          <!-- Banda Inferior: Controles adaptativos por @container (Tap-to-Toggle en móvil / Hover en escritorio) -->
          <div
            @click.stop="touchHudActivity(cam.id)"
            @dblclick.stop
            @pointerdown="touchHudActivity(cam.id)"
            class="absolute inset-x-0 bottom-0 px-2.5 sm:px-3.5 pb-2.5 sm:pb-3 pt-8 bg-gradient-to-t from-black/90 via-black/55 to-transparent transition-opacity duration-200 flex items-center justify-between gap-2 z-20"
            :class="hudVisibilityClass(cam.id)"
          >
            <!-- Izquierda: Audio (Mute en táctiles / Slider expandible en escritorio) -->
            <div
              class="group/vol flex items-center bg-white/10 hover:bg-white/15 rounded-xl backdrop-blur-sm border border-white/10 transition-colors shrink-0"
              :class="!isCoarsePointer ? 'pr-0 @sm:hover:pr-2 @sm:focus-within:pr-2 @lg:pr-2.5' : ''"
            >
              <button
                type="button"
                @click="toggleMute(cam.id)"
                class="flex items-center justify-center rounded-xl transition-colors cursor-pointer shrink-0"
                :class="[
                  hudButtonSizeClass,
                  isCameraMuted(cam.id) ? 'text-rose-400 hover:text-rose-300' : 'text-white hover:text-teal-300',
                ]"
                :title="isCameraMuted(cam.id) ? 'Activar sonido' : 'Silenciar'"
                :aria-label="isCameraMuted(cam.id) ? 'Activar sonido' : 'Silenciar'"
              >
                <svg v-if="isCameraMuted(cam.id)" class="w-5 h-5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"></path>
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2"></path>
                </svg>
                <svg v-else class="w-5 h-5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"></path>
                </svg>
              </button>
              <input
                v-if="!isCoarsePointer"
                type="range"
                min="0"
                max="1"
                step="0.05"
                :value="getEffectiveVolume(cam.id)"
                @input="setCameraVolume(cam.id, $event.target.value)"
                class="hidden @sm:block h-1 accent-teal-400 cursor-pointer bg-white/25 rounded-lg transition-all duration-200 w-0 opacity-0 group-hover/vol:w-16 group-hover/vol:opacity-100 focus:w-16 focus:opacity-100 @lg:w-20 @lg:opacity-100"
                :title="`Volumen: ${Math.round(getEffectiveVolume(cam.id) * 100)}%`"
                aria-label="Control de volumen"
              >
            </div>

            <!-- Derecha: Acciones adaptativas -->
            <div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <!-- Botón Chat Gemini: directo desde @sm, dentro de menú ⋯ en < @sm -->
              <button
                v-if="cam.type === 'rtsp'"
                type="button"
                @click="toggleGeminiChat(cam.id)"
                class="hidden @sm:inline-flex relative items-center justify-center rounded-xl backdrop-blur-sm transition-colors border cursor-pointer"
                :class="[
                  hudButtonSizeClass,
                  geminiChatOpen[cam.id]
                    ? 'bg-indigo-500/85 border-indigo-300 text-white'
                    : 'bg-white/10 hover:bg-white/20 text-white border-white/10',
                ]"
                :title="geminiChatOpen[cam.id] ? 'Ocultar chat de sucesos Gemini' : 'Ver sucesos Gemini de hoy (Personas por hora)'"
                aria-label="Chat de sucesos Gemini"
              >
                <svg class="w-5 h-5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path>
                </svg>
                <span
                  v-if="(geminiUnreadByCam[cam.id] || 0) > 0 && !geminiChatOpen[cam.id]"
                  class="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-indigo-500 text-white text-[9px] font-black leading-4 text-center shadow ring-1 ring-zinc-950"
                >
                  {{ geminiUnreadByCam[cam.id] > 99 ? '99+' : geminiUnreadByCam[cam.id] }}
                </span>
              </button>

              <!-- Botón PTZ: siempre visible directamente si la cámara soporta PTZ -->
              <button
                v-if="cam.type === 'rtsp' && getRtspMeta(cam.id)?.soportaPtz"
                type="button"
                @click="togglePtzPanel(cam.id)"
                class="inline-flex items-center justify-center rounded-xl backdrop-blur-sm transition-colors border cursor-pointer"
                :class="[
                  hudButtonSizeClass,
                  isPtzOpen(cam.id)
                    ? 'bg-purple-500/85 border-purple-300 text-white shadow-lg shadow-purple-500/30'
                    : 'bg-white/10 hover:bg-white/20 text-white border-white/10',
                ]"
                :title="isPtzOpen(cam.id) ? 'Cerrar controles PTZ' : 'Abrir controles PTZ (Joystick y Presets)'"
                aria-label="Controles PTZ"
              >
                <svg class="w-5 h-5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 9l4-4 4 4m0 6l-4 4-4-4m-6-2l-4-4 4-4m12 8l4-4-4-4"></path>
                </svg>
              </button>

              <!-- Botón Ajustar Encuadre (Cover/Contain): directo desde @lg, en menú ⋯ en < @lg -->
              <button
                type="button"
                @click="toggleZoom(cam.id)"
                class="hidden @lg:inline-flex items-center justify-center rounded-xl backdrop-blur-sm transition-colors border cursor-pointer"
                :class="[
                  hudButtonSizeClass,
                  videoZoom[cam.id]
                    ? 'bg-teal-500/25 border-teal-400/50 text-teal-200'
                    : 'bg-white/10 hover:bg-white/20 text-white border-white/10',
                ]"
                :title="videoZoom[cam.id] ? 'Rellenar marco (recortar bordes)' : 'Ver encuadre completo (sin recorte)'"
                aria-label="Ajustar encuadre"
              >
                <svg v-if="videoZoom[cam.id]" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V6a2 2 0 012-2h2M4 16v2a2 2 0 002 2h2m8-16h2a2 2 0 012 2v2m-4 12h2a2 2 0 002-2v-2M8 8h8v8H8z" />
                </svg>
                <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V6a2 2 0 012-2h2M4 16v2a2 2 0 002 2h2m8-16h2a2 2 0 012 2v2m-4 12h2a2 2 0 002-2v-2" />
                </svg>
              </button>

              <!-- Botón Picture-in-Picture: directo desde @lg, en menú ⋯ en < @lg -->
              <button
                v-if="isPipSupported"
                type="button"
                @click="togglePictureInPicture(cam.id)"
                class="hidden @lg:inline-flex items-center justify-center rounded-xl backdrop-blur-sm transition-colors border cursor-pointer"
                :class="[
                  hudButtonSizeClass,
                  String(pipCameraId) === String(cam.id)
                    ? 'bg-teal-500/85 border-teal-300 text-zinc-950'
                    : 'bg-white/10 hover:bg-white/20 text-white border-white/10',
                ]"
                :title="String(pipCameraId) === String(cam.id) ? 'Salir de Picture-in-Picture' : 'Picture-in-Picture'"
                aria-label="Picture-in-Picture"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <rect x="3" y="5" width="18" height="14" rx="2" stroke-width="2"></rect>
                  <rect x="12" y="11" width="7" height="5" rx="1" fill="currentColor" stroke="none"></rect>
                </svg>
              </button>

              <!-- Menú contextual "Más" (⋯): visible cuando el tile es < @lg -->
              <div class="relative inline-flex @lg:hidden">
                <button
                  type="button"
                  @click.stop="toggleOverflowMenu(cam.id)"
                  class="relative inline-flex items-center justify-center rounded-xl backdrop-blur-sm transition-colors border cursor-pointer"
                  :class="[
                    hudButtonSizeClass,
                    String(openMenuCamId) === String(cam.id)
                      ? 'bg-teal-500/80 border-teal-300 text-zinc-950'
                      : 'bg-white/10 hover:bg-white/20 text-white border-white/10',
                  ]"
                  title="Más opciones"
                  aria-label="Más opciones"
                  :aria-expanded="String(openMenuCamId) === String(cam.id)"
                >
                  <svg class="w-5 h-5 sm:w-4 sm:h-4" fill="currentColor" viewBox="0 0 24 24">
                    <circle cx="5" cy="12" r="2"></circle>
                    <circle cx="12" cy="12" r="2"></circle>
                    <circle cx="19" cy="12" r="2"></circle>
                  </svg>
                  <!-- Punto de notificación Gemini cuando Gemini está dentro del menú (< @sm) -->
                  <span
                    v-if="cam.type === 'rtsp' && (geminiUnreadByCam[cam.id] || 0) > 0 && !geminiChatOpen[cam.id]"
                    class="@sm:hidden absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-indigo-500 ring-2 ring-zinc-950"
                  ></span>
                </button>

                <!-- Popover de opciones agrupadas -->
                <div
                  v-if="String(openMenuCamId) === String(cam.id)"
                  @click.stop
                  class="absolute bottom-full right-0 mb-2 w-56 bg-zinc-950/95 backdrop-blur-xl border border-white/15 rounded-2xl p-1.5 shadow-2xl z-40 flex flex-col gap-1"
                >
                  <!-- Chat Gemini (solo visible aquí en < @sm) -->
                  <button
                    v-if="cam.type === 'rtsp'"
                    type="button"
                    @click="handleMenuAction(cam.id, () => toggleGeminiChat(cam.id))"
                    class="@sm:hidden w-full min-h-[42px] px-3 rounded-xl text-left text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer"
                    :class="geminiChatOpen[cam.id] ? 'bg-indigo-500/20 text-indigo-200' : 'text-zinc-200 hover:bg-white/10'"
                  >
                    <span class="flex items-center gap-2.5">
                      <svg class="w-4 h-4 text-indigo-300 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path>
                      </svg>
                      <span>Sucesos Gemini</span>
                    </span>
                    <span
                      v-if="(geminiUnreadByCam[cam.id] || 0) > 0 && !geminiChatOpen[cam.id]"
                      class="px-1.5 py-0.5 rounded-full bg-indigo-500 text-white text-[10px] font-black"
                    >
                      {{ geminiUnreadByCam[cam.id] > 99 ? '99+' : geminiUnreadByCam[cam.id] }}
                    </span>
                  </button>

                  <!-- Ajustar encuadre (Cover / Contain) -->
                  <button
                    type="button"
                    @click="handleMenuAction(cam.id, () => toggleZoom(cam.id))"
                    class="w-full min-h-[42px] px-3 rounded-xl text-left text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer"
                    :class="videoZoom[cam.id] ? 'bg-teal-500/15 text-teal-200' : 'text-zinc-200 hover:bg-white/10'"
                  >
                    <span class="flex items-center gap-2.5">
                      <svg class="w-4 h-4 text-teal-300 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V6a2 2 0 012-2h2M4 16v2a2 2 0 002 2h2m8-16h2a2 2 0 012 2v2m-4 12h2a2 2 0 002-2v-2" />
                      </svg>
                      <span>{{ videoZoom[cam.id] ? 'Rellenar marco' : 'Encuadre completo' }}</span>
                    </span>
                  </button>

                  <!-- Picture-in-Picture -->
                  <button
                    v-if="isPipSupported"
                    type="button"
                    @click="handleMenuAction(cam.id, () => togglePictureInPicture(cam.id))"
                    class="w-full min-h-[42px] px-3 rounded-xl text-left text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer"
                    :class="String(pipCameraId) === String(cam.id) ? 'bg-teal-500/15 text-teal-200' : 'text-zinc-200 hover:bg-white/10'"
                  >
                    <span class="flex items-center gap-2.5">
                      <svg class="w-4 h-4 text-zinc-300 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <rect x="3" y="5" width="18" height="14" rx="2" stroke-width="2"></rect>
                        <rect x="12" y="11" width="7" height="5" rx="1" fill="currentColor" stroke="none"></rect>
                      </svg>
                      <span>{{ String(pipCameraId) === String(cam.id) ? 'Salir de PiP' : 'Picture-in-Picture' }}</span>
                    </span>
                  </button>
                </div>
              </div>

              <!-- Botón Fullscreen (nativo + fallback Pseudo-Fullscreen CSS en iOS Safari) -->
              <button
                type="button"
                @click="toggleFullscreen(cam.id)"
                class="inline-flex items-center justify-center bg-white/10 hover:bg-white/20 text-white rounded-xl backdrop-blur-sm transition-colors border border-white/10 cursor-pointer"
                :class="hudButtonSizeClass"
                :title="isTileFullscreen(cam.id) ? 'Salir de Pantalla Completa' : 'Pantalla Completa'"
                :aria-label="isTileFullscreen(cam.id) ? 'Salir de Pantalla Completa' : 'Pantalla Completa'"
              >
                <svg v-if="!isTileFullscreen(cam.id)" class="w-5 h-5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"></path>
                </svg>
                <svg v-else class="w-5 h-5 sm:w-4 sm:h-4 text-rose-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 9V4H4m0 0l5 5M15 9V4h5m0 0l-5 5M9 15v5H4m0 0l5-5M15 15v5h5m0 0l-5-5"></path>
                </svg>
              </button>
            </div>
          </div>

          <!-- Overlay Flotante tipo Chat de Sucesos Gemini (Personas por hora) -->
          <RtspGeminiChatOverlay
            v-if="cam.type === 'rtsp' && geminiChatOpen[cam.id]"
            :camera-name="cam.name"
            :gemini-enabled="Boolean(getRtspMeta(cam.id)?.aiConfig?.geminiEnabled)"
            :events="geminiFeedByCam[cam.id] || []"
            :loading="Boolean(geminiLoadingByCam[cam.id])"
            :error="geminiErrorByCam[cam.id] || ''"
            @close="toggleGeminiChat(cam.id)"
            @refresh="loadGeminiFeedForCamera(cam.id, { force: true })"
            @open-config="openGeminiConfigForCamera(cam.id)"
          />

          <!-- Control PTZ adaptativo (HUD Joystick 360° en escritorio / Bottom Sheet en móvil) -->
          <PtzControlPanel
            v-if="cam.type === 'rtsp' && isPtzOpen(cam.id)"
            :camera-id="cam.id"
            :camera-name="cam.name"
            :presets="ptzPresets[cam.id] || []"
            :mode="isMobileViewport ? 'sheet' : 'hud'"
            :is-focus-active="isPtzFocusMode"
            @close="closePtzPanel"
            @move="(v) => ptzMove(cam.id, v.x, v.y, v.zoom)"
            @stop="ptzStop(cam.id)"
            @home="ptzGotoHome(cam.id)"
            @refresh-presets="loadPresets(cam.id)"
            @goto-preset="(token) => ptzGotoPreset(cam.id, token)"
            @create-preset="(name) => ptzCreatePreset(cam.id, name)"
            @remove-preset="(token) => ptzRemovePreset(cam.id, token)"
          />
        </div>
        
        <div v-if="cameras.length === 0" class="col-span-full h-64 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center gap-4 bg-zinc-950/30">
          <div class="w-16 h-16 rounded-full bg-zinc-900 flex items-center justify-center shadow-inner">
            <svg class="w-8 h-8 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
          </div>
          <p class="text-zinc-500 font-medium">No hay transmisiones seleccionadas para monitoreo.</p>
        </div>
      </div>
    </div>

    <!-- Modal de confirmación para eliminar cámara RTSP -->
    <Teleport to="body">
      <div
        v-if="cameraToDelete"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-[fade-in_0.2s_ease-out]"
        @click.self="cancelDeleteCamera"
      >
        <div class="bg-zinc-900 border border-white/10 rounded-2xl p-6 max-w-md w-full shadow-2xl">
          <div class="flex items-start gap-4">
            <div class="w-11 h-11 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 shrink-0">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
              </svg>
            </div>
            <div class="flex-1 min-w-0">
              <h3 class="text-lg font-bold text-white">Eliminar Cámara RTSP</h3>
              <p class="text-sm text-zinc-400 mt-1.5 leading-relaxed">
                ¿Estás seguro de que deseas eliminar permanentemente la cámara
                <span class="text-white font-semibold">"{{ cameraToDelete.name }}"</span>?
                Esta acción no se puede deshacer.
              </p>
            </div>
          </div>

          <div v-if="deleteCameraError" class="mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400 font-medium">
            {{ deleteCameraError }}
          </div>

          <div class="flex justify-end gap-3 mt-6">
            <button
              type="button"
              @click="cancelDeleteCamera"
              :disabled="isDeletingCamera"
              class="px-4 py-2 rounded-xl text-sm font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-white/5 transition-colors disabled:opacity-50 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              @click="confirmDeleteCamera"
              :disabled="isDeletingCamera"
              class="px-4 py-2 rounded-xl text-sm font-bold bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-600/20 transition-colors flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <svg v-if="isDeletingCamera" class="animate-spin w-4 h-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {{ isDeletingCamera ? 'Eliminando...' : 'Sí, eliminar' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Modal de Snapshot ONVIF -->
      <div
        v-if="snapshotModal"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
        @click.self="snapshotModal = null"
      >
        <div class="bg-zinc-900 border border-white/10 rounded-2xl p-5 max-w-2xl w-full shadow-2xl">
          <div class="flex items-center justify-between mb-3">
            <div>
              <h3 class="text-base font-bold text-white">Snapshot ONVIF · {{ snapshotModal.name }}</h3>
              <p class="text-[11px] text-zinc-400 font-mono">{{ snapshotModal.timestamp }}</p>
            </div>
            <button @click="snapshotModal = null" class="text-zinc-400 hover:text-white text-xl px-2 cursor-pointer">&times;</button>
          </div>
          <div class="bg-black rounded-xl overflow-hidden border border-white/10 flex items-center justify-center max-h-[65vh]">
            <img :src="snapshotModal.dataUrl" alt="Snapshot" class="w-full h-full object-contain max-h-[65vh]" />
          </div>
          <div class="flex justify-end gap-2 mt-4">
            <a
              :href="snapshotModal.dataUrl"
              :download="`snapshot-${snapshotModal.id}-${Date.now()}.jpg`"
              class="px-4 py-2 rounded-xl text-xs font-bold bg-teal-500 hover:bg-teal-400 text-zinc-950 transition-colors"
            >Descargar JPG</a>
            <button
              type="button"
              @click="snapshotModal = null"
              class="px-4 py-2 rounded-xl text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 cursor-pointer"
            >Cerrar</button>
          </div>
        </div>
      </div>

      <!-- Modal de confirmación para reiniciar cámara IP -->
      <div
        v-if="cameraToReboot"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
        @click.self="cameraToReboot = null"
      >
        <div class="bg-zinc-900 border border-white/10 rounded-2xl p-6 max-w-md w-full shadow-2xl">
          <h3 class="text-lg font-bold text-white">Reiniciar Cámara IP</h3>
          <p class="text-sm text-zinc-400 mt-1.5 leading-relaxed">
            ¿Deseas enviar un reinicio físico por ONVIF a <span class="text-white font-semibold">"{{ cameraToReboot.name }}"</span>?
            La transmisión se interrumpirá brevemente mientras reinicia el dispositivo.
          </p>
          <div class="flex justify-end gap-3 mt-6">
            <button
              type="button"
              @click="cameraToReboot = null"
              class="px-4 py-2 rounded-xl text-sm font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 cursor-pointer"
            >Cancelar</button>
            <button
              type="button"
              @click="confirmRebootCamera"
              class="px-4 py-2 rounded-xl text-sm font-bold bg-amber-500 hover:bg-amber-400 text-zinc-950 cursor-pointer"
            >Sí, reiniciar</button>
          </div>
        </div>
      </div>

      <!-- Modal de Configuración de Calidad e IA (YOLO) -->
      <div
        v-if="qualityModalCam"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
        @click.self="closeQualityModal"
      >
        <div class="bg-zinc-900 border border-white/10 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
          <div class="flex items-start justify-between gap-3">
            <div>
              <h3 class="text-base font-bold text-white">Configuración · {{ qualityModalCam.name }}</h3>
              <p class="text-[11px] text-zinc-400 mt-0.5">Ajusta calidad de video y detección de objetos YOLO en el gateway.</p>
            </div>
            <button type="button" @click="closeQualityModal" class="text-zinc-400 hover:text-white text-xl leading-none px-1 cursor-pointer">&times;</button>
          </div>

          <!-- Pestañas Calidad / IA -->
          <div class="grid grid-cols-2 gap-1.5 bg-zinc-950 p-1 rounded-xl border border-white/5">
            <button
              type="button"
              @click="settingsModalTab = 'quality'"
              class="py-1.5 rounded-lg text-xs font-bold transition cursor-pointer"
              :class="settingsModalTab === 'quality' ? 'bg-teal-500/20 text-teal-300 border border-teal-500/30' : 'text-zinc-400 hover:text-white'"
            >Calidad de Video</button>
            <button
              type="button"
              @click="settingsModalTab = 'ai'"
              class="py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5"
              :class="settingsModalTab === 'ai' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'text-zinc-400 hover:text-white'"
            >
              <span>Detección IA</span>
              <span v-if="aiForm.ia_habilitada" class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            </button>
          </div>

          <!-- TAB 1: CALIDAD DE VIDEO -->
          <div v-if="settingsModalTab === 'quality'" class="space-y-4">
            <!-- Perfiles rápidos -->
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              <button
                v-for="preset in qualityModalPresets"
                :key="preset.key"
                type="button"
                @click="applyQualityModalPreset(preset.key)"
                class="px-2 py-2 rounded-xl text-[11px] font-semibold border transition cursor-pointer text-center"
                :class="selectedQualityModalPreset === preset.key
                  ? 'bg-teal-500/20 text-teal-300 border-teal-500/40'
                  : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200 hover:border-zinc-700'"
              >
                {{ preset.label }}
              </button>
            </div>

            <!-- Parámetros detallados -->
            <div class="grid grid-cols-2 gap-3 bg-zinc-950/60 border border-white/5 rounded-xl p-3.5">
              <div>
                <label class="block text-[11px] text-zinc-400 mb-1">Resolución</label>
                <select
                  v-model.number="qualityForm.video_resolucion"
                  @change="selectedQualityModalPreset = 'custom'"
                  class="w-full px-2.5 py-1.5 bg-zinc-900 border border-zinc-700 rounded-lg text-xs text-zinc-100 focus:border-teal-500 focus:outline-none"
                >
                  <option :value="480">480p (SD)</option>
                  <option :value="720">720p (HD)</option>
                  <option :value="1080">1080p (Full HD)</option>
                  <option :value="1440">1440p (2K)</option>
                  <option :value="0">Nativa (Original)</option>
                </select>
              </div>
              <div>
                <label class="block text-[11px] text-zinc-400 mb-1">Preset x264</label>
                <select
                  v-model="qualityForm.video_preset"
                  @change="selectedQualityModalPreset = 'custom'"
                  class="w-full px-2.5 py-1.5 bg-zinc-900 border border-zinc-700 rounded-lg text-xs text-zinc-100 focus:border-teal-500 focus:outline-none"
                >
                  <option value="ultrafast">ultrafast (menor CPU)</option>
                  <option value="superfast">superfast</option>
                  <option value="veryfast">veryfast (recomendado)</option>
                </select>
              </div>
              <div class="col-span-2">
                <div class="flex justify-between text-[11px] text-zinc-400 mb-1">
                  <span>Cuadros por segundo (FPS)</span>
                  <span class="font-mono text-teal-300 font-semibold">{{ qualityForm.video_fps }} fps</span>
                </div>
                <input
                  v-model.number="qualityForm.video_fps"
                  @input="selectedQualityModalPreset = 'custom'"
                  type="range"
                  min="10"
                  max="30"
                  step="5"
                  class="w-full accent-teal-500"
                />
              </div>
              <div class="col-span-2">
                <div class="flex justify-between text-[11px] text-zinc-400 mb-1">
                  <span>Bitrate de Video (máx.)</span>
                  <span class="font-mono text-teal-300 font-semibold">{{ qualityForm.video_bitrate_kbps }} kbps</span>
                </div>
                <input
                  v-model.number="qualityForm.video_bitrate_kbps"
                  @input="selectedQualityModalPreset = 'custom'"
                  type="range"
                  min="800"
                  max="6000"
                  step="100"
                  class="w-full accent-teal-500"
                />
              </div>
            </div>

            <!-- Estimación de almacenamiento -->
            <div class="flex items-center justify-between text-[11px] bg-zinc-950/70 border border-white/5 rounded-xl px-3 py-2 text-zinc-300">
              <span>Almacenamiento estimado:</span>
              <span class="font-mono text-teal-300 font-semibold">~{{ estimatedModalMbPer15Min }} MB / 15m · ~{{ estimatedModalGbPer24h }} GB / 24h</span>
            </div>
          </div>

          <!-- TAB 2: DETECCIÓN IA (YOLO11n) -->
          <div v-else class="space-y-3.5">
            <label class="flex items-center justify-between bg-zinc-950/70 border border-white/5 rounded-xl px-3.5 py-2.5 cursor-pointer">
              <div>
                <span class="text-xs font-bold text-zinc-100 block">Activar Detección YOLO11n</span>
                <span class="text-[10px] text-zinc-400">Analiza frames en el gateway local y marca eventos en el DVR</span>
              </div>
              <input v-model="aiForm.ia_habilitada" type="checkbox" class="w-4 h-4 accent-emerald-500 cursor-pointer" />
            </label>

            <div class="bg-zinc-950/60 border border-white/5 rounded-xl p-3.5 space-y-3" :class="!aiForm.ia_habilitada ? 'opacity-50 pointer-events-none' : ''">
              <div>
                <span class="block text-[11px] text-zinc-400 mb-2">Objetos a detectar</span>
                <div class="flex flex-wrap gap-1.5">
                  <button
                    v-for="opt in aiClassOptions"
                    :key="opt.value"
                    type="button"
                    @click="toggleAiClass(opt.value)"
                    class="px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer"
                    :class="aiForm.selectedClasses.includes(opt.value)
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-zinc-200'"
                  >{{ opt.label }}</button>
                </div>
              </div>

              <div>
                <div class="flex justify-between text-[11px] text-zinc-400 mb-1">
                  <span>Confianza mínima</span>
                  <span class="font-mono text-emerald-300 font-semibold">{{ Math.round(aiForm.ia_confianza_min * 100) }}%</span>
                </div>
                <input
                  v-model.number="aiForm.ia_confianza_min"
                  type="range"
                  min="0.25"
                  max="0.95"
                  step="0.05"
                  class="w-full accent-emerald-500"
                />
              </div>

              <div>
                <div class="flex justify-between text-[11px] text-zinc-400 mb-1">
                  <span>Frecuencia de análisis</span>
                  <span class="font-mono text-emerald-300 font-semibold">{{ aiForm.ia_fps }} fps</span>
                </div>
                <input
                  v-model.number="aiForm.ia_fps"
                  type="range"
                  min="1"
                  max="3"
                  step="1"
                  class="w-full accent-emerald-500"
                />
              </div>

              <label class="flex items-center justify-between pt-2.5 border-t border-white/5 cursor-pointer">
                <div class="pr-2">
                  <span class="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                    <span>Análisis inteligente Gemini</span>
                    <span class="text-[9px] font-mono px-1.5 py-0.5 rounded bg-indigo-500/20 border border-indigo-400/30 text-indigo-200">Flash-Lite</span>
                  </span>
                  <span class="text-[10px] text-zinc-400 block mt-0.5">Describe la escena, clasifica el riesgo y filtra falsas alarmas bajo tu cuota mensual</span>
                </div>
                <input v-model="aiForm.gemini_habilitado" type="checkbox" class="w-4 h-4 accent-indigo-500 cursor-pointer shrink-0" />
              </label>
            </div>
          </div>

          <p v-if="qualityModalCam.isLive" class="text-[11px] text-amber-300/90 bg-amber-500/10 border border-amber-500/20 rounded-xl px-3 py-2">
            La cámara está transmitiendo ahora. Al guardar, el stream se reiniciará brevemente para aplicar los cambios.
          </p>

          <div v-if="qualityModalError" class="text-red-400 text-xs bg-red-500/10 border border-red-500/20 p-2.5 rounded-xl">
            {{ qualityModalError }}
          </div>

          <div class="flex justify-end gap-2.5 pt-1">
            <button
              type="button"
              @click="closeQualityModal"
              :disabled="savingQuality"
              class="px-4 py-2 rounded-xl text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 disabled:opacity-50 cursor-pointer"
            >Cancelar</button>
            <button
              type="button"
              @click="saveQualityConfig"
              :disabled="savingQuality"
              class="px-4 py-2 rounded-xl text-xs font-bold bg-teal-500 hover:bg-teal-400 text-zinc-950 disabled:opacity-50 cursor-pointer"
            >{{ savingQuality ? 'Aplicando...' : 'Guardar y Aplicar' }}</button>
          </div>
        </div>
      </div>

      <!-- Toast de notificaciones ONVIF -->
      <div
        v-if="onvifToast"
        class="fixed bottom-5 right-5 z-[80] px-4 py-3 rounded-xl border shadow-2xl text-xs font-semibold backdrop-blur-md transition-all"
        :class="onvifToast.type === 'error'
          ? 'bg-red-950/90 border-red-500/40 text-red-200'
          : 'bg-zinc-900/95 border-teal-500/40 text-teal-200'"
      >
        {{ onvifToast.message }}
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { io } from 'socket.io-client'
import * as mediasoupClient from 'mediasoup-client'
import { useAuthStore } from '../stores/auth.store'
import { http } from '../api/http'
import RtspGeminiChatOverlay from './RtspGeminiChatOverlay.vue'
import PtzControlPanel from './PtzControlPanel.vue'

const cameras = ref([])
const rtspCameras = ref([])
const videoZoom = ref({}) // track framing state (object-contain vs object-cover) per camera
const visibleRtspUrls = ref({})

// Controles de pantalla completa, PiP, volumen, cajas IA y distribución del muro
const wallContainer = ref(null)
const showSidebar = ref(localStorage.getItem('nvr_show_sidebar') !== 'false')
const showAiBoxes = ref(localStorage.getItem('nvr_show_ai_boxes') !== 'false')
const gridMode = ref(localStorage.getItem('nvr_grid_mode') || 'auto')
const isWallFullscreen = ref(false)
const fullscreenCamId = ref(null)
const pseudoFullscreenCamId = ref(null)
const pipCameraId = ref(null)
const isPipSupported = computed(() => {
  if (typeof document === 'undefined' || typeof HTMLVideoElement === 'undefined') return false
  const hasStandardPiP = Boolean(
    document.pictureInPictureEnabled &&
      typeof HTMLVideoElement.prototype.requestPictureInPicture === 'function',
  )
  const hasWebkitPiP = typeof HTMLVideoElement.prototype.webkitSetPresentationMode === 'function'
  return hasStandardPiP || hasWebkitPiP
})

// Detección reactiva de viewport móvil y puntero táctil + HUD tap-to-toggle
const isMobileViewport = ref(typeof window !== 'undefined' ? window.innerWidth < 768 : false)
const isCoarsePointer = ref(
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(hover: none), (pointer: coarse)').matches
    : false,
)
const visibleHudCamId = ref(null)
const openMenuCamId = ref(null)
let hudHideTimer = null
let coarsePointerMediaQuery = null
const HUD_AUTO_HIDE_MS = 4000

const hudButtonSizeClass = computed(() => (isCoarsePointer.value ? 'w-11 h-11' : 'w-9 h-9'))

const effectiveFullscreenCamId = computed(() => fullscreenCamId.value || pseudoFullscreenCamId.value)

function isTileFullscreen(camId) {
  return effectiveFullscreenCamId.value !== null && String(effectiveFullscreenCamId.value) === String(camId)
}

function clearHudTimer() {
  if (hudHideTimer) {
    clearTimeout(hudHideTimer)
    hudHideTimer = null
  }
}

function scheduleHudAutoHide(camId) {
  clearHudTimer()
  if (!isCoarsePointer.value) return
  if (String(openMenuCamId.value) === String(camId) || isPtzOpen(camId)) return
  hudHideTimer = setTimeout(() => {
    if (
      String(visibleHudCamId.value) === String(camId) &&
      String(openMenuCamId.value) !== String(camId) &&
      !isPtzOpen(camId)
    ) {
      visibleHudCamId.value = null
    }
    hudHideTimer = null
  }, HUD_AUTO_HIDE_MS)
}

function showHudForCamera(camId) {
  visibleHudCamId.value = String(camId)
  scheduleHudAutoHide(camId)
}

function touchHudActivity(camId) {
  if (!isCoarsePointer.value) return
  if (String(visibleHudCamId.value) !== String(camId)) {
    visibleHudCamId.value = String(camId)
  }
  scheduleHudAutoHide(camId)
}

function isHudVisible(camId) {
  const key = String(camId)
  return (
    String(visibleHudCamId.value) === key ||
    String(openMenuCamId.value) === key ||
    isPtzOpen(camId)
  )
}

function hudVisibilityClass(camId) {
  if (isHudVisible(camId)) {
    return 'opacity-100 pointer-events-auto'
  }
  if (isCoarsePointer.value) {
    return 'opacity-0 pointer-events-none'
  }
  return 'opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto focus-within:opacity-100 focus-within:pointer-events-auto'
}

function handleTileTap(camId) {
  const key = String(camId)
  if (openMenuCamId.value !== null) {
    openMenuCamId.value = null
    if (isCoarsePointer.value) {
      scheduleHudAutoHide(key)
    }
    return
  }

  if (!isCoarsePointer.value) return

  if (String(visibleHudCamId.value) === key && !isPtzOpen(camId)) {
    clearHudTimer()
    visibleHudCamId.value = null
  } else {
    showHudForCamera(key)
  }
}

function toggleOverflowMenu(camId) {
  const key = String(camId)
  if (String(openMenuCamId.value) === key) {
    openMenuCamId.value = null
    scheduleHudAutoHide(key)
  } else {
    openMenuCamId.value = key
    visibleHudCamId.value = key
    clearHudTimer()
  }
}

function handleMenuAction(camId, actionFn) {
  openMenuCamId.value = null
  actionFn()
  scheduleHudAutoHide(camId)
}

function handleVideoDblClick(camId) {
  if (isCoarsePointer.value) return
  toggleZoom(camId)
}

function updateViewportAndPointer() {
  if (typeof window === 'undefined') return
  isMobileViewport.value = window.innerWidth < 768
  if (coarsePointerMediaQuery) {
    isCoarsePointer.value = coarsePointerMediaQuery.matches
  }
}

const cameraVolume = ref({}) // cameraId -> 0..1
const cameraMuted = ref({}) // cameraId -> boolean
const liveAiBoxes = {} // cameraId -> Array<{ label, category, confidence, bbox }>
const aiBoxTimers = {} // cameraId -> timeoutId (TTL auto-limpieza)

const AI_BOX_TTL_MS = 1400
const AI_CATEGORY_COLORS = {
  persona: { stroke: '#14b8a6' },
  animal: { stroke: '#f59e0b' },
  vehiculo: { stroke: '#a855f7' },
  otro: { stroke: '#a1a1aa' },
}

function toggleAiBoxes() {
  showAiBoxes.value = !showAiBoxes.value
  localStorage.setItem('nvr_show_ai_boxes', String(showAiBoxes.value))
  renderAllOverlays()
}

function clearCameraOverlay(camId) {
  if (aiBoxTimers[camId]) {
    clearTimeout(aiBoxTimers[camId])
    delete aiBoxTimers[camId]
  }
  delete liveAiBoxes[camId]
  const canvas = document.getElementById('overlay-' + camId)
  if (canvas) {
    const ctx = canvas.getContext('2d')
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height)
  }
}

function renderCameraOverlay(camId) {
  const canvas = document.getElementById('overlay-' + camId)
  const videoEl = document.getElementById('video-' + camId)
  if (!canvas || !videoEl) return

  const cw = canvas.clientWidth
  const ch = canvas.clientHeight
  if (!cw || !ch) return

  const dpr = window.devicePixelRatio || 1
  const targetW = Math.round(cw * dpr)
  const targetH = Math.round(ch * dpr)
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW
    canvas.height = targetH
  }

  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, cw, ch)

  const boxes = liveAiBoxes[camId]
  // En modo Picture-in-Picture no se dibujan cajas IA
  if (!showAiBoxes.value || String(pipCameraId.value) === String(camId) || !Array.isArray(boxes) || boxes.length === 0) return

  const vw = videoEl.videoWidth
  const vh = videoEl.videoHeight
  if (!vw || !vh) return

  // Ajuste geométrico exacto para object-contain (videoZoom activo) y object-cover
  const isContain = Boolean(videoZoom.value[camId])
  const scale = isContain ? Math.min(cw / vw, ch / vh) : Math.max(cw / vw, ch / vh)
  const renderW = vw * scale
  const renderH = vh * scale
  const offsetX = (cw - renderW) / 2
  const offsetY = (ch - renderH) / 2

  ctx.font = 'bold 12px ui-sans-serif, system-ui, -apple-system, sans-serif'
  ctx.textBaseline = 'middle'

  for (const item of boxes) {
    if (!Array.isArray(item.bbox) || item.bbox.length < 4) continue
    const [nx, ny, nw, nh] = item.bbox
    const px = offsetX + nx * renderW
    const py = offsetY + ny * renderH
    const pw = nw * renderW
    const ph = nh * renderH

    // Omitir cajas completamente fuera del área recortada en object-cover
    if (px + pw < 0 || py + ph < 0 || px > cw || py > ch) continue

    const palette = AI_CATEGORY_COLORS[item.category] || AI_CATEGORY_COLORS.otro

    // Solo contorno exterior limpio (sin relleno interior que opaque al sujeto)
    ctx.strokeStyle = palette.stroke
    ctx.lineWidth = 2
    ctx.strokeRect(px, py, pw, ph)

    // Etiqueta sin bloque relleno: solo texto nítido con contorno oscuro fino por encima de la caja
    const pct = Math.round((Number(item.confidence) || 0) * 100)
    const labelText = `${translateAiLabel(item.label)} ${pct}%`
    const textW = ctx.measureText(labelText).width
    const textX = Math.max(4, Math.min(cw - textW - 4, px))
    const textY = py >= 18 ? py - 8 : Math.min(ch - 8, py + 12)

    ctx.save()
    ctx.lineWidth = 3
    ctx.lineJoin = 'round'
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)'
    ctx.strokeText(labelText, textX, textY)
    ctx.fillStyle = palette.stroke
    ctx.fillText(labelText, textX, textY)
    ctx.restore()
  }
}

function renderAllOverlays() {
  nextTick(() => {
    for (const cam of cameras.value) {
      renderCameraOverlay(cam.id)
    }
  })
}

const gridOptions = [
  { value: 'auto', label: 'Auto', title: 'Distribución automática según cámaras activas' },
  { value: '1', label: '1×1', title: '1 cámara por fila (máximo tamaño)' },
  { value: '2', label: '2×2', title: '2 columnas' },
  { value: '3', label: '3×3', title: '3 columnas' },
]

const isBaseSingleCameraView = computed(() => {
  return (gridMode.value === '1' && cameras.value.length >= 1) || (gridMode.value === 'auto' && cameras.value.length === 1)
})

const activePtzCamId = ref(null)

const activePtzCam = computed(() => {
  if (activePtzCamId.value === null) return null
  return cameras.value.find((c) => String(c.id) === String(activePtzCamId.value)) || null
})

function isPtzOpen(camId) {
  return activePtzCamId.value !== null && String(activePtzCamId.value) === String(camId)
}

const isPtzFocusMode = computed(() => {
  if (!activePtzCam.value) return false
  if (isMobileViewport.value) return false
  if (effectiveFullscreenCamId.value) return false
  return !isBaseSingleCameraView.value && cameras.value.length > 1
})

const isSingleCameraView = computed(() => {
  return isBaseSingleCameraView.value || isPtzFocusMode.value
})

const gridColsClass = computed(() => {
  if (isPtzFocusMode.value) return 'grid-cols-1'
  if (gridMode.value === '1') return 'grid-cols-1'
  if (gridMode.value === '2') return 'grid-cols-1 md:grid-cols-2'
  if (gridMode.value === '3') return 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
  // Auto
  if (cameras.value.length <= 1) return 'grid-cols-1'
  if (cameras.value.length <= 4) return 'grid-cols-1 md:grid-cols-2'
  return 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
})

function toggleSidebar() {
  showSidebar.value = !showSidebar.value
  localStorage.setItem('nvr_show_sidebar', String(showSidebar.value))
  renderAllOverlays()
}

function setGridMode(mode) {
  if (isPtzFocusMode.value) {
    closePtzPanel()
  }
  gridMode.value = mode
  localStorage.setItem('nvr_grid_mode', mode)
  renderAllOverlays()
}

function toggleWallFullscreen() {
  const el = wallContainer.value
  if (!el) return
  if (!document.fullscreenElement) {
    el.requestFullscreen?.() || el.webkitRequestFullscreen?.()
  } else {
    document.exitFullscreen?.()
  }
}

function handleFullscreenChange() {
  const fsEl = document.fullscreenElement || document.webkitFullscreenElement || null
  isWallFullscreen.value = fsEl === wallContainer.value
  if (fsEl && typeof fsEl.id === 'string' && fsEl.id.startsWith('cam-tile-')) {
    fullscreenCamId.value = fsEl.id.slice('cam-tile-'.length)
  } else {
    fullscreenCamId.value = null
  }
  setTimeout(() => renderAllOverlays(), 120)
}

function isCameraMuted(camId) {
  return Boolean(cameraMuted.value[camId]) || (cameraVolume.value[camId] ?? 1) === 0
}

function getEffectiveVolume(camId) {
  if (cameraMuted.value[camId]) return 0
  return cameraVolume.value[camId] ?? 1
}

function syncVideoVolumeState(camId) {
  const videoEl = document.getElementById('video-' + camId)
  if (!videoEl) return
  cameraMuted.value[camId] = Boolean(videoEl.muted)
  cameraVolume.value[camId] = Number.isFinite(videoEl.volume) ? videoEl.volume : 1
}

function toggleMute(camId) {
  const videoEl = document.getElementById('video-' + camId)
  if (!videoEl) return
  const nextMuted = !isCameraMuted(camId)
  videoEl.muted = nextMuted
  cameraMuted.value[camId] = nextMuted
  if (!nextMuted && (videoEl.volume === 0 || (cameraVolume.value[camId] ?? 1) === 0)) {
    videoEl.volume = 1
    cameraVolume.value[camId] = 1
  }
}

function setCameraVolume(camId, rawVal) {
  const vol = Math.max(0, Math.min(1, Number(rawVal)))
  cameraVolume.value[camId] = vol
  const muted = vol === 0
  cameraMuted.value[camId] = muted
  const videoEl = document.getElementById('video-' + camId)
  if (videoEl) {
    videoEl.volume = vol
    videoEl.muted = muted
  }
}

async function togglePictureInPicture(camId) {
  if (!isPipSupported.value) return
  const videoEl = document.getElementById('video-' + camId)
  if (!videoEl) return

  try {
    if (typeof videoEl.requestPictureInPicture === 'function' && document.pictureInPictureEnabled) {
      if (document.pictureInPictureElement === videoEl) {
        await document.exitPictureInPicture()
      } else {
        await videoEl.requestPictureInPicture()
      }
      return
    }
    if (typeof videoEl.webkitSetPresentationMode === 'function') {
      const nextMode = videoEl.webkitPresentationMode === 'picture-in-picture' ? 'inline' : 'picture-in-picture'
      videoEl.webkitSetPresentationMode(nextMode)
      if (nextMode === 'picture-in-picture') {
        handleEnterPiP(camId)
      } else {
        handleLeavePiP(camId)
      }
    }
  } catch (err) {
    console.warn('No se pudo alternar Picture-in-Picture:', err)
    showOnvifToast('No se pudo activar Picture-in-Picture en esta transmisión', 'error')
  }
}

function handleEnterPiP(camId) {
  pipCameraId.value = String(camId)
  const canvas = document.getElementById('overlay-' + camId)
  if (canvas) {
    const ctx = canvas.getContext('2d')
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height)
  }
}

function handleLeavePiP(camId) {
  if (String(pipCameraId.value) === String(camId)) {
    pipCameraId.value = null
  }
  nextTick(() => renderCameraOverlay(camId))
}

function exitPiPForCamera(camId) {
  const videoEl = document.getElementById('video-' + camId)
  if (videoEl && document.pictureInPictureElement === videoEl) {
    document.exitPictureInPicture().catch(() => {})
  }
  if (String(pipCameraId.value) === String(camId)) {
    pipCameraId.value = null
  }
}

function toggleRtspVisibility(camId) {
  visibleRtspUrls.value[camId] = !visibleRtspUrls.value[camId]
}

function maskRtspUrl(url) {
  if (!url) return ''
  const match = url.match(/^(rtsp:\/\/)(?:[^@]+@)?([^/?#]+)(.*)$/i)
  if (match) {
    return `${match[1]}${match[2]}/••••••`
  }
  return url.slice(0, 14) + '••••••'
}

function toggleZoom(camId) {
  videoZoom.value[camId] = !videoZoom.value[camId]
  nextTick(() => renderCameraOverlay(camId))
}

const auth = useAuthStore()
let socket = null
let device = null
let recvTransport = null
const activeCameraIds = ref(new Set())
const loadingCameraIds = ref(new Set())
const consumingProducerIds = new Set()
let isDeviceReady = false

const handleCameraRegistered = () => {
  if (socket && socket.connected) {
    socket.emit('get-rtsp-cameras', (list) => {
      if (Array.isArray(list)) rtspCameras.value = list
    })
  }
}

const handleWindowResize = () => {
  updateViewportAndPointer()
  renderAllOverlays()
}

const handleGlobalKeydown = (event) => {
  if (event.key !== 'Escape') return
  if (openMenuCamId.value !== null) {
    openMenuCamId.value = null
    return
  }
  if (pseudoFullscreenCamId.value !== null) {
    exitPseudoFullscreen()
    return
  }
  if (activePtzCamId.value !== null) {
    closePtzPanel()
  }
}

onMounted(async () => {
  window.addEventListener('rtsp-camera-registered', handleCameraRegistered)
  window.addEventListener('resize', handleWindowResize)
  window.addEventListener('keydown', handleGlobalKeydown)
  document.addEventListener('fullscreenchange', handleFullscreenChange)
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    coarsePointerMediaQuery = window.matchMedia('(hover: none), (pointer: coarse)')
    coarsePointerMediaQuery.addEventListener?.('change', updateViewportAndPointer)
    updateViewportAndPointer()
  }
  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000'
  socket = io(backendUrl, {
    auth: (cb) => {
      cb({ token: auth.token })
    }
  })

  socket.on('connect', async () => {
    console.log('Conectado al servidor de Mediasoup')
    await initDevice()

    // 1. Solicitar lista de cámaras RTSP primero (con nombres reales y estado isLive)
    const list = await new Promise(resolve => socket.emit('get-rtsp-cameras', resolve))
    rtspCameras.value = Array.isArray(list) ? list : []

    // 2. Consumir productores activos de webcam
    const producerIds = await new Promise(resolve => socket.emit('getStreamerId', resolve))
    for (const pid of (producerIds || [])) {
      await consumeTrack(pid)
    }

    // 3. Reconectar cámaras RTSP vivas en el servidor o activas antes de la desconexión
    const camerasToConnect = new Set(activeCameraIds.value)
    for (const cam of rtspCameras.value) {
      if (cam.isLive) {
        camerasToConnect.add(cam.id)
      }
    }

    for (const camId of camerasToConnect) {
      if (!loadingCameraIds.value.has(camId)) {
        const camObj = rtspCameras.value.find(c => c.id === camId) || { id: camId }
        await requestCameraStream(camObj, { silent: true })
      }
    }

    // 4. Resincronizar chats Gemini que ya estuvieran abiertos tras una reconexión
    for (const [openCamId, isOpen] of Object.entries(geminiChatOpen.value)) {
      if (isOpen) {
        loadGeminiFeedForCamera(openCamId, { force: true })
      }
    }

    isDeviceReady = true
  })

  socket.on('disconnect', () => {
    console.warn('Conexión perdida con el servidor. Limpiando reproductores...');
    // Al perder conexión, limpiar el grid visual y el transporte local
    if (document.pictureInPictureElement) {
      document.exitPictureInPicture().catch(() => {});
    }
    pipCameraId.value = null;
    closePtzPanel();
    exitPseudoFullscreen();
    openMenuCamId.value = null;
    visibleHudCamId.value = null;
    cameras.value = [];
    if (recvTransport) {
      recvTransport.close();
      recvTransport = null;
    }
    if (device) {
      device = null;
    }
  })

  socket.on('new-producer', async (producerId) => {
    await consumeTrack(producerId)
  })

  socket.on('streamer-disconnected', (streamerId) => {
    console.log(`Streamer desconectado: ${streamerId}. Removiendo de la vista.`);
    exitPiPForCamera(streamerId);
    cameras.value = cameras.value.filter(c => c.id !== streamerId);
  })

  socket.on('camera-stopped', ({ cameraId, intentional, dvrActive }) => {
    console.log(`Cámara detenida globalmente: ${cameraId}. Intencional: ${intentional}. DVR: ${dvrActive}`);
    exitPiPForCamera(cameraId);
    clearCameraOverlay(cameraId);
    clearGeminiChatState(cameraId);
    if (isPtzOpen(cameraId)) {
      closePtzPanel();
    }
    if (String(pseudoFullscreenCamId.value) === String(cameraId)) {
      exitPseudoFullscreen();
    }
    if (String(openMenuCamId.value) === String(cameraId)) {
      openMenuCamId.value = null;
    }
    if (String(visibleHudCamId.value) === String(cameraId)) {
      clearHudTimer();
      visibleHudCamId.value = null;
    }
    activeCameraIds.value.delete(cameraId);
    const streamObj = cameras.value.find(c => c.id === cameraId);
    if (streamObj) {
      streamObj.mediaStream.getTracks().forEach(t => t.stop());
      cameras.value = cameras.value.filter(c => c.id !== cameraId);
    }

    if (intentional === false) {
      const cam = rtspCameras.value.find(c => c.id === cameraId);
      const hasDvr = Boolean(dvrActive || cam?.grabacion_activa);
      if (hasDvr) {
        // El backend coordina la auto-reconexión de cámaras con DVR activo; al volver isLive=true se reconectará vía rtsp-cameras-updated
        console.log(`Cámara ${cameraId} tiene DVR activo; esperando reconexión coordinada desde el backend...`);
        return;
      }

      console.log(`Intentando auto-reconectar cámara ${cameraId} en 5 segundos...`);
      setTimeout(() => {
        const currentCam = rtspCameras.value.find(c => c.id === cameraId);
        if (currentCam && currentCam.isOnline && !activeCameraIds.value.has(cameraId) && !loadingCameraIds.value.has(cameraId)) {
          requestCameraStream(currentCam, { silent: true });
        }
      }, 5000);
    }
  })

  socket.on('rtsp-cameras-updated', (list) => {
    rtspCameras.value = list;

    if (!isDeviceReady) return;

    // Si alguna cámara está EN VIVO y no la estamos viendo localmente, auto-conectar
    for (const cam of rtspCameras.value) {
      if (cam.isLive && !activeCameraIds.value.has(cam.id) && !loadingCameraIds.value.has(cam.id)) {
        requestCameraStream(cam);
      }
    }
  })

  socket.on('camera-motion', ({ cameraId, cameraName }) => {
    motionAlerts.value[cameraId] = true
    showOnvifToast(`Movimiento detectado en "${cameraName || cameraId}"`)
    setTimeout(() => {
      motionAlerts.value[cameraId] = false
    }, 8000)
  })

  socket.on('camera-ai-detection', ({ cameraId, cameraName, label, confidence, count }) => {
    const labelEs = translateAiLabel(label)
    const pct = Math.round((Number(confidence) || 0) * 100)
    const text = `${labelEs}${count > 1 ? ` ×${count}` : ''} ${pct}%`
    aiAlerts.value[cameraId] = { text, ts: Date.now() }
    showOnvifToast(`IA (${cameraName || cameraId}): ${text}`)
    setTimeout(() => {
      if (aiAlerts.value[cameraId] && Date.now() - aiAlerts.value[cameraId].ts >= 9500) {
        delete aiAlerts.value[cameraId]
      }
    }, 10000)
  })

  socket.on('camera-ai-enriched', (payload) => {
    const { cameraId, falsaAlarma, riesgo, resumen } = payload || {}
    const camIdStr = String(cameraId)

    // Alimentar chat superpuesto en vivo para detecciones de personas comentadas por Gemini
    handleIncomingGeminiEnriched(payload)

    if (falsaAlarma) {
      delete aiAlerts.value[camIdStr]
      return
    }
    const riskLabels = { bajo: 'BAJO', medio: 'MEDIO', alto: 'ALTO', critico: 'CRÍTICO' }
    const riskTag = riskLabels[riesgo] || String(riesgo || '').toUpperCase()
    const shortText = resumen ? `${riskTag}: ${resumen.slice(0, 65)}` : `Riesgo ${riskTag}`
    aiAlerts.value[camIdStr] = { text: shortText, ts: Date.now() }
    if (riesgo === 'alto' || riesgo === 'critico') {
      showOnvifToast(`⚠ Gemini [${riskTag}]: ${resumen || 'Alerta de seguridad detectada'}`, 'error')
    } else if (resumen) {
      showOnvifToast(`Gemini [${riskTag}]: ${resumen}`)
    }
    setTimeout(() => {
      if (aiAlerts.value[camIdStr] && Date.now() - aiAlerts.value[camIdStr].ts >= 11500) {
        delete aiAlerts.value[camIdStr]
      }
    }, 12000)
  })

  socket.on('camera-ai-boxes', ({ cameraId, boxes }) => {
    const camIdStr = String(cameraId)
    if (aiBoxTimers[camIdStr]) {
      clearTimeout(aiBoxTimers[camIdStr])
      delete aiBoxTimers[camIdStr]
    }

    if (Array.isArray(boxes) && boxes.length > 0) {
      liveAiBoxes[camIdStr] = boxes
      renderCameraOverlay(camIdStr)
      aiBoxTimers[camIdStr] = setTimeout(() => {
        clearCameraOverlay(camIdStr)
      }, AI_BOX_TTL_MS)
    } else {
      clearCameraOverlay(camIdStr)
    }
  })
})

onUnmounted(() => {
  window.removeEventListener('rtsp-camera-registered', handleCameraRegistered)
  window.removeEventListener('resize', handleWindowResize)
  window.removeEventListener('keydown', handleGlobalKeydown)
  document.removeEventListener('fullscreenchange', handleFullscreenChange)
  coarsePointerMediaQuery?.removeEventListener?.('change', updateViewportAndPointer)
  clearHudTimer()
  exitPseudoFullscreen()
  if (document.pictureInPictureElement) {
    document.exitPictureInPicture().catch(() => {})
  }
  for (const timer of Object.values(aiBoxTimers)) {
    clearTimeout(timer)
  }
  if (socket) socket.disconnect()
})

async function initDevice() {
  const rtpCapabilities = await new Promise(resolve => socket.emit('getRouterRtpCapabilities', resolve))
  device = new mediasoupClient.Device()
  await device.load({ routerRtpCapabilities: rtpCapabilities })

  const transportInfo = await new Promise(resolve => socket.emit('createWebRtcTransport', resolve))
  
  const iceServers = import.meta.env.VITE_TURN_URL ? [{
    urls: import.meta.env.VITE_TURN_URL,
    username: import.meta.env.VITE_TURN_USERNAME,
    credential: import.meta.env.VITE_TURN_CREDENTIAL
  }] : undefined

  recvTransport = device.createRecvTransport({
    ...transportInfo,
    iceServers
  })

  recvTransport.on('connect', async ({ dtlsParameters }, callback, errback) => {
    try {
      await new Promise(resolve => socket.emit('connectTransport', { transportId: recvTransport.id, dtlsParameters }, resolve))
      callback()
    } catch (err) {
      errback(err)
    }
  })
}

async function consumeTrack(producerId) {
  if (!producerId || !recvTransport || !device) return
  if (consumingProducerIds.has(producerId)) return
  if (cameras.value.some(c => c.producerIds.includes(producerId))) return

  consumingProducerIds.add(producerId)
  try {
    const { id, kind, rtpParameters, appData } = await new Promise(resolve => 
      socket.emit('consume', { producerId, rtpCapabilities: device.rtpCapabilities }, resolve)
    )

    const consumer = await recvTransport.consume({
      id,
      producerId,
      kind,
      rtpParameters,
    })

    const streamId = appData?.cameraId || appData?.socketId || producerId;
    const isRtsp = !!appData?.cameraId;
    if (isRtsp) {
      activeCameraIds.value.add(streamId);
    }

    let streamObj = cameras.value.find(c => c.id === streamId);
    if (!streamObj) {
      streamObj = {
        id: streamId,
        name: isRtsp 
          ? (rtspCameras.value.find(c => c.id === streamId)?.name || `Cámara ${streamId}`)
          : (appData?.streamName || `Streamer ${streamId.slice(0, 5)}`),
        type: isRtsp ? 'rtsp' : 'webcam',
        mediaStream: new MediaStream(),
        producerIds: []
      };
      cameras.value.push(streamObj);
    }

    // Evitar pistas duplicadas del mismo tipo (video/audio) dentro del MediaStream
    streamObj.mediaStream
      .getTracks()
      .filter(t => t.kind === consumer.track.kind)
      .forEach(oldTrack => {
        streamObj.mediaStream.removeTrack(oldTrack);
        oldTrack.stop();
      });

    // Agregar track al MediaStream existente del grupo
    streamObj.mediaStream.addTrack(consumer.track);
    if (!streamObj.producerIds.includes(producerId)) {
      streamObj.producerIds.push(producerId);
    }

    // Detectar cierre del productor desde el lado de MediaSoup
    consumer.on('producerclose', () => {
      console.log(`Productor cerrado para el consumer: ${consumer.id}. Removiendo track.`);
      consumer.close();
      
      streamObj.mediaStream.removeTrack(consumer.track);
      streamObj.producerIds = streamObj.producerIds.filter(pid => pid !== producerId);
      
      if (streamObj.producerIds.length === 0) {
        cameras.value = cameras.value.filter(c => c.id !== streamId);
      }
    });

    await new Promise(resolve => socket.emit('resume', { consumerId: id }, resolve))

    // Usar nextTick para asegurar que la etiqueta <video> ya fue montada por Vue
    await nextTick();
    const videoEl = document.getElementById('video-' + streamId);
    if (videoEl) {
      // Reasignar srcObject si llegó una pista de video después del audio para inicializar el decoder
      if (videoEl.srcObject !== streamObj.mediaStream || consumer.track.kind === 'video') {
        videoEl.srcObject = streamObj.mediaStream;
      }
      if (cameraVolume.value[streamId] === undefined) {
        cameraVolume.value[streamId] = 1;
      }
      if (cameraMuted.value[streamId] === undefined) {
        cameraMuted.value[streamId] = Boolean(videoEl.muted);
      }
      videoEl.volume = cameraVolume.value[streamId];
      videoEl.muted = Boolean(cameraMuted.value[streamId]);
      videoEl.play().catch(() => {
        // Fallback ante política de autoplay del navegador cuando el stream trae audio
        videoEl.muted = true;
        cameraMuted.value[streamId] = true;
        videoEl.play().catch(err => console.warn('Error autoplay:', err));
      });
    }

  } catch (err) {
    console.error('Error consuming track:', err)
  } finally {
    consumingProducerIds.delete(producerId)
  }
}

async function requestCameraStream(camera, options = {}) {
  try {
    loadingCameraIds.value.add(camera.id);
    await new Promise((resolve, reject) => {
      socket.emit('request-camera-stream', { cameraId: camera.id }, async (res) => {
        if (res && res.error) reject(new Error(res.error));
        else {
          activeCameraIds.value.add(camera.id);
          if (res && res.videoProducerId) {
            await consumeTrack(res.videoProducerId);
          }
          if (res && res.audioProducerId) {
            await consumeTrack(res.audioProducerId);
          }
          resolve(res);
        }
      });
    });
  } catch (err) {
    console.error('Error al activar stream de la cámara:', err);
    activeCameraIds.value.delete(camera.id);
    if (!options.silent) {
      alert('No se pudo activar: ' + (err.message || 'Sin permisos'));
    }
  } finally {
    loadingCameraIds.value.delete(camera.id);
  }
}

function hideLocalCamera(cameraId) {
  // Solo limpiar la vista local, no apagar el stream global
  exitPiPForCamera(cameraId);
  clearGeminiChatState(cameraId);
  if (isPtzOpen(cameraId)) {
    closePtzPanel();
  }
  if (String(pseudoFullscreenCamId.value) === String(cameraId)) {
    exitPseudoFullscreen();
  }
  activeCameraIds.value.delete(cameraId);
  const streamObj = cameras.value.find(c => c.id === cameraId);
  if (streamObj) {
    streamObj.mediaStream.getTracks().forEach(t => t.stop());
    cameras.value = cameras.value.filter(c => c.id !== cameraId);
  }
}

function disconnectCamera(cameraId) {
  // Acción global: Apagar el stream para todos y deshabilitar grabación
  socket.emit('stop-camera-broadcast', { cameraId });
  
  // Limpieza local preventiva
  hideLocalCamera(cameraId);
}

async function toggleGrabacion(camera) {
  if (camera.isToggling) return;
  
  camera.isToggling = true;
  const newState = !camera.grabacion_activa;
  
  try {
    const res = await new Promise((resolve) => {
      socket.emit('toggle-dvr', { cameraId: camera.id, state: newState }, resolve);
    });

    if (res && res.success) {
      camera.grabacion_activa = res.grabacion_activa;
    } else {
      console.error('Error del servidor al cambiar grabación:', res?.error);
      alert('Error: ' + (res?.error || 'Desconocido'));
    }
  } catch (err) {
    console.error('Error al cambiar grabación:', err)
    alert('No se pudo cambiar el estado de grabación')
  } finally {
    camera.isToggling = false;
  }
}

function enterPseudoFullscreen(camId) {
  pseudoFullscreenCamId.value = String(camId)
  if (typeof document !== 'undefined') {
    document.body.style.overflow = 'hidden'
  }
  setTimeout(() => renderAllOverlays(), 120)
}

function exitPseudoFullscreen() {
  if (pseudoFullscreenCamId.value === null) return
  pseudoFullscreenCamId.value = null
  if (typeof document !== 'undefined') {
    document.body.style.overflow = ''
  }
  setTimeout(() => renderAllOverlays(), 120)
}

async function toggleFullscreen(camId) {
  const key = String(camId)
  const el = document.getElementById('cam-tile-' + key)
  if (!el) return

  if (String(pseudoFullscreenCamId.value) === key) {
    exitPseudoFullscreen()
    return
  }

  const currentFs = document.fullscreenElement || document.webkitFullscreenElement
  if (currentFs === el) {
    if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {})
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen()
    }
    return
  }

  // En iOS Safari u otros navegadores donde requestFullscreen no existe o falla en <div>, usar Pseudo-Fullscreen CSS
  const requestFn = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen
  if (typeof requestFn === 'function') {
    try {
      const result = requestFn.call(el)
      if (result && typeof result.then === 'function') {
        await result
      }
      return
    } catch {
      enterPseudoFullscreen(key)
      return
    }
  }

  enterPseudoFullscreen(key)
}

const cameraToDelete = ref(null)
const isDeletingCamera = ref(false)
const deleteCameraError = ref('')

function promptDeleteCamera(cam) {
  cameraToDelete.value = cam
  deleteCameraError.value = ''
}

function cancelDeleteCamera() {
  if (isDeletingCamera.value) return
  cameraToDelete.value = null
  deleteCameraError.value = ''
}

async function confirmDeleteCamera() {
  if (!cameraToDelete.value || isDeletingCamera.value) return
  const id = cameraToDelete.value.id
  isDeletingCamera.value = true
  deleteCameraError.value = ''

  try {
    await http.delete(`/transmisiones/${id}`)
    rtspCameras.value = rtspCameras.value.filter(c => c.id !== id)
    console.log(`Cámara ${id} eliminada exitosamente.`)
    cameraToDelete.value = null
  } catch (err) {
    console.error('Error eliminando cámara RTSP:', err)
    deleteCameraError.value = err.response?.data?.message || 'Error al eliminar la cámara'
  } finally {
    isDeletingCamera.value = false
  }
}

// ==================== CONTROLES ONVIF (FASE 2 Y FASE 3) ====================
const ptzPresets = ref({})
const ptzMovingIds = new Set()

const onvifBusy = ref({})
const motionEnabled = ref({})
const motionAlerts = ref({})
const snapshotModal = ref(null)
const cameraToReboot = ref(null)
const onvifToast = ref(null)
let toastTimer = null

function showOnvifToast(message, type = 'success') {
  onvifToast.value = { message, type }
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    onvifToast.value = null
  }, 4000)
}

function getRtspMeta(camId) {
  return rtspCameras.value.find(c => String(c.id) === String(camId))
}

// ==================== CHAT SUPERPUESTO GEMINI (PERSONAS POR HORA) ====================
const GEMINI_FEED_MAX_ITEMS = 200
const geminiChatOpen = ref({})
const geminiFeedByCam = ref({})
const geminiUnreadByCam = ref({})
const geminiLoadingByCam = ref({})
const geminiErrorByCam = ref({})
const geminiLoadedByCam = ref({})
const geminiFeedDateByCam = {}

function formatLocalDateYmd(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput)
  if (Number.isNaN(d.getTime())) return ''
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

function normalizeGeminiChatEvent(raw) {
  if (!raw) return null
  const id = Number(raw.id ?? raw.deteccionId)
  const resumen = String(raw.gemini_resumen ?? raw.resumen ?? '').trim()
  if (!id || !resumen) return null

  const rawDate = raw.detectado_en ?? raw.detectadoEn ?? new Date().toISOString()
  const etiquetas = Array.isArray(raw.gemini_etiquetas)
    ? raw.gemini_etiquetas
    : (Array.isArray(raw.etiquetas) ? raw.etiquetas : [])

  return {
    id,
    categoria: raw.categoria || 'persona',
    clase: raw.clase || 'person',
    cantidad: Math.max(1, Number(raw.cantidad) || 1),
    gemini_falsa_alarma: Boolean(raw.gemini_falsa_alarma ?? raw.falsaAlarma ?? false),
    gemini_riesgo: raw.gemini_riesgo ?? raw.riesgo ?? 'bajo',
    gemini_resumen: resumen,
    gemini_detalle: String(raw.gemini_detalle ?? raw.detalle ?? '').trim() || null,
    gemini_etiquetas: etiquetas,
    detectado_en: rawDate,
  }
}

function mergeGeminiEvents(existingList, incomingList) {
  const byId = new Map()
  for (const item of existingList || []) {
    if (item && item.id) byId.set(item.id, item)
  }
  for (const item of incomingList || []) {
    if (item && item.id) byId.set(item.id, item)
  }
  const merged = [...byId.values()].sort((a, b) => {
    const ta = new Date(a.detectado_en).getTime() || 0
    const tb = new Date(b.detectado_en).getTime() || 0
    return ta - tb
  })
  return merged.length > GEMINI_FEED_MAX_ITEMS
    ? merged.slice(merged.length - GEMINI_FEED_MAX_ITEMS)
    : merged
}

async function loadGeminiFeedForCamera(camId, { force = false } = {}) {
  const key = String(camId)
  const today = formatLocalDateYmd()
  if (!force && geminiLoadedByCam.value[key] && geminiFeedDateByCam[key] === today) {
    return
  }

  const numericId = Number(key)
  if (!Number.isFinite(numericId) || numericId <= 0) return

  geminiLoadingByCam.value[key] = true
  geminiErrorByCam.value[key] = ''

  try {
    const res = await http.get('/detecciones', {
      params: {
        transmisionId: numericId,
        fecha: today,
        categoria: 'persona',
        soloConGemini: 'true',
        order: 'desc',
        limit: GEMINI_FEED_MAX_ITEMS,
      },
    })
    const rows = Array.isArray(res.data) ? res.data : []
    const normalized = rows.map(normalizeGeminiChatEvent).filter(Boolean)
    const sameDayExisting = geminiFeedDateByCam[key] === today ? (geminiFeedByCam.value[key] || []) : []
    geminiFeedByCam.value[key] = force ? mergeGeminiEvents([], normalized) : mergeGeminiEvents(sameDayExisting, normalized)
    geminiFeedDateByCam[key] = today
    geminiLoadedByCam.value[key] = true
  } catch (err) {
    console.warn(`No se pudo cargar historial Gemini para cámara ${key}:`, err)
    geminiErrorByCam.value[key] = err.response?.data?.message || 'No se pudieron cargar los sucesos de hoy'
  } finally {
    geminiLoadingByCam.value[key] = false
  }
}

function toggleGeminiChat(camId) {
  const key = String(camId)
  const next = !geminiChatOpen.value[key]
  geminiChatOpen.value[key] = next
  if (next) {
    // Evitar colisión en viewports estrechos o móviles con PTZ abierto
    if (isMobileViewport.value && isPtzOpen(key)) {
      closePtzPanel()
    }
    geminiUnreadByCam.value[key] = 0
    const today = formatLocalDateYmd()
    const needsLoad = !geminiLoadedByCam.value[key] || geminiFeedDateByCam[key] !== today
    if (needsLoad) {
      loadGeminiFeedForCamera(key)
    }
  }
}

function handleIncomingGeminiEnriched(payload) {
  if (!payload || !payload.cameraId) return
  const isPerson = payload.categoria === 'persona' || (!payload.categoria && payload.clase === 'person')
  if (!isPerson) return

  const normalized = normalizeGeminiChatEvent(payload)
  if (!normalized) return

  const today = formatLocalDateYmd()
  const eventDay = formatLocalDateYmd(normalized.detectado_en)
  if (eventDay && eventDay !== today) return

  const key = String(payload.cameraId)
  const prevList = geminiFeedDateByCam[key] === today ? (geminiFeedByCam.value[key] || []) : []
  const alreadyExists = prevList.some((item) => item.id === normalized.id)

  geminiFeedByCam.value[key] = mergeGeminiEvents(prevList, [normalized])
  geminiFeedDateByCam[key] = today

  if (!geminiChatOpen.value[key] && !normalized.gemini_falsa_alarma && !alreadyExists) {
    geminiUnreadByCam.value[key] = (geminiUnreadByCam.value[key] || 0) + 1
  }
}

function openGeminiConfigForCamera(camId) {
  const meta = getRtspMeta(camId)
  if (!meta) return
  openQualityModal(meta)
  settingsModalTab.value = 'ai'
}

function clearGeminiChatState(camId) {
  const key = String(camId)
  delete geminiChatOpen.value[key]
  delete geminiFeedByCam.value[key]
  delete geminiUnreadByCam.value[key]
  delete geminiLoadingByCam.value[key]
  delete geminiErrorByCam.value[key]
  delete geminiLoadedByCam.value[key]
  delete geminiFeedDateByCam[key]
}

function closePtzPanel() {
  const prevId = activePtzCamId.value
  if (prevId === null) return
  ptzStop(prevId)
  activePtzCamId.value = null
  nextTick(() => {
    renderAllOverlays()
    setTimeout(() => renderAllOverlays(), 150)
  })
}

function togglePtzPanel(camId) {
  const key = String(camId)
  if (isPtzOpen(key)) {
    closePtzPanel()
    return
  }

  if (activePtzCamId.value !== null) {
    ptzStop(activePtzCamId.value)
  }

  openMenuCamId.value = null

  // Exclusión mutua con Chat Gemini en móvil o pantallas estrechas
  if (isMobileViewport.value || (!isBaseSingleCameraView.value && !effectiveFullscreenCamId.value)) {
    geminiChatOpen.value[key] = false
  }

  activePtzCamId.value = key
  if (!ptzPresets.value[key]) {
    loadPresets(key)
  }

  nextTick(() => {
    renderAllOverlays()
    setTimeout(() => renderAllOverlays(), 150)
    if (isMobileViewport.value) {
      const tileEl = document.getElementById('cam-tile-' + key)
      tileEl?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
    }
  })
}

function ptzMove(camId, x, y, zoom) {
  if (!socket || !socket.connected) return
  ptzMovingIds.add(String(camId))
  socket.emit('onvif-ptz-move', { cameraId: String(camId), x, y, zoom }, (res) => {
    if (res && !res.success) {
      showOnvifToast(res.error || 'Error enviando movimiento PTZ', 'error')
    }
  })
}

function ptzStop(camId) {
  const key = String(camId)
  if (!ptzMovingIds.has(key)) return
  ptzMovingIds.delete(key)
  if (!socket || !socket.connected) return
  socket.emit('onvif-ptz-stop', { cameraId: key })
}

async function ptzGotoHome(camId) {
  try {
    await http.post(`/onvif/cameras/${camId}/ptz/home`)
  } catch (err) {
    showOnvifToast(err.response?.data?.message || 'La cámara no soporta posición Home', 'error')
  }
}

async function loadPresets(camId) {
  try {
    const res = await http.get(`/onvif/cameras/${camId}/ptz/presets`)
    ptzPresets.value[camId] = Array.isArray(res.data) ? res.data : []
  } catch (err) {
    showOnvifToast(err.response?.data?.message || 'Error cargando presets', 'error')
  }
}

async function ptzGotoPreset(camId, token) {
  try {
    await http.post(`/onvif/cameras/${camId}/ptz/presets/${encodeURIComponent(token)}/goto`)
  } catch (err) {
    showOnvifToast(err.response?.data?.message || 'Error al mover al preset', 'error')
  }
}

async function ptzCreatePreset(camId, presetName) {
  const name = String(presetName || '').trim()
  if (!name) return
  try {
    await http.post(`/onvif/cameras/${camId}/ptz/presets`, { presetName: name })
    await loadPresets(camId)
    showOnvifToast(`Preset "${name}" guardado`)
  } catch (err) {
    showOnvifToast(err.response?.data?.message || 'Error al guardar preset', 'error')
  }
}

async function ptzRemovePreset(camId, token) {
  try {
    await http.delete(`/onvif/cameras/${camId}/ptz/presets/${encodeURIComponent(token)}`)
    await loadPresets(camId)
    showOnvifToast('Preset eliminado')
  } catch (err) {
    showOnvifToast(err.response?.data?.message || 'Error eliminando preset', 'error')
  }
}

async function takeSnapshot(cam) {
  onvifBusy.value[cam.id] = true
  try {
    const res = await http.post(`/onvif/cameras/${cam.id}/snapshot`)
    const { contentType, base64 } = res.data || {}
    if (!base64) throw new Error('Respuesta de snapshot vacía')
    snapshotModal.value = {
      id: cam.id,
      name: cam.name,
      timestamp: new Date().toLocaleString(),
      dataUrl: `data:${contentType || 'image/jpeg'};base64,${base64}`,
    }
  } catch (err) {
    showOnvifToast(err.response?.data?.message || 'No se pudo obtener el snapshot ONVIF', 'error')
  } finally {
    onvifBusy.value[cam.id] = false
  }
}

async function syncCameraTime(cam) {
  onvifBusy.value[cam.id] = true
  try {
    await http.post(`/onvif/cameras/${cam.id}/sync-time`)
    showOnvifToast(`Hora sincronizada en "${cam.name}"`)
  } catch (err) {
    showOnvifToast(err.response?.data?.message || 'Error sincronizando hora ONVIF', 'error')
  } finally {
    onvifBusy.value[cam.id] = false
  }
}

async function toggleCameraMotion(cam) {
  onvifBusy.value[cam.id] = true
  const next = !motionEnabled.value[cam.id]
  try {
    const res = await http.post(`/onvif/cameras/${cam.id}/motion-events`, { enable: next })
    motionEnabled.value[cam.id] = Boolean(res.data?.active)
    showOnvifToast(next ? `Alertas de movimiento activadas en "${cam.name}"` : `Alertas desactivadas en "${cam.name}"`)
  } catch (err) {
    showOnvifToast(err.response?.data?.message || 'La cámara no soporta eventos ONVIF', 'error')
  } finally {
    onvifBusy.value[cam.id] = false
  }
}

function promptRebootCamera(cam) {
  cameraToReboot.value = cam
}

async function confirmRebootCamera() {
  const cam = cameraToReboot.value
  if (!cam) return
  cameraToReboot.value = null
  onvifBusy.value[cam.id] = true
  try {
    await http.post(`/onvif/cameras/${cam.id}/reboot`)
    showOnvifToast(`Reinicio enviado a "${cam.name}"`)
  } catch (err) {
    showOnvifToast(err.response?.data?.message || 'Error enviando reinicio ONVIF', 'error')
  } finally {
    onvifBusy.value[cam.id] = false
  }
}

// --- Configuración dinámica de calidad de video e IA (YOLO) ---
const qualityModalCam = ref(null)
const settingsModalTab = ref('quality')
const savingQuality = ref(false)
const qualityModalError = ref('')
const selectedQualityModalPreset = ref('custom')
const aiAlerts = ref({})

const qualityForm = ref({
  video_resolucion: 1080,
  video_fps: 20,
  video_bitrate_kbps: 2500,
  video_preset: 'veryfast',
})

const aiForm = ref({
  ia_habilitada: false,
  selectedClasses: ['person', 'dog', 'cat', 'car'],
  ia_confianza_min: 0.5,
  ia_fps: 1,
  gemini_habilitado: false,
})

const aiClassOptions = [
  { value: 'person', label: 'Persona' },
  { value: 'dog', label: 'Perro' },
  { value: 'cat', label: 'Gato' },
  { value: 'bird', label: 'Ave' },
  { value: 'car', label: 'Auto' },
  { value: 'motorcycle', label: 'Moto' },
  { value: 'truck', label: 'Camión' },
  { value: 'bicycle', label: 'Bicicleta' },
  { value: 'backpack', label: 'Mochila' },
]

function translateAiLabel(label) {
  const found = aiClassOptions.find((o) => o.value === label)
  return found ? found.label : (label || 'Objeto')
}

function toggleAiClass(cls) {
  const list = aiForm.value.selectedClasses
  if (list.includes(cls)) {
    if (list.length > 1) {
      aiForm.value.selectedClasses = list.filter((c) => c !== cls)
    }
  } else {
    aiForm.value.selectedClasses = [...list, cls]
  }
}

const qualityModalPresets = [
  { key: 'eco', label: 'Eco 720p', resolution: 720, fps: 15, bitrate: 1500, preset: 'superfast' },
  { key: 'standard', label: 'Estándar 1080p', resolution: 1080, fps: 20, bitrate: 2500, preset: 'veryfast' },
  { key: 'high', label: 'Alta 1080p', resolution: 1080, fps: 25, bitrate: 3500, preset: 'veryfast' },
  { key: 'custom', label: 'Personalizado', resolution: null, fps: null, bitrate: null, preset: null },
]

function detectPresetKey(cfg) {
  const matched = qualityModalPresets.find(
    (p) =>
      p.resolution !== null &&
      p.resolution === cfg.resolution &&
      p.fps === cfg.fps &&
      p.bitrate === cfg.bitrateKbps &&
      p.preset === cfg.preset,
  )
  return matched ? matched.key : 'custom'
}

function openQualityModal(cam) {
  const cfg = cam.videoConfig || {
    resolution: 1080,
    fps: 20,
    bitrateKbps: 2500,
    preset: 'veryfast',
  }
  const ai = cam.aiConfig || {
    enabled: false,
    classes: ['person', 'dog', 'cat', 'car'],
    minConfidence: 0.5,
    fps: 1,
  }
  qualityModalCam.value = cam
  settingsModalTab.value = 'quality'
  qualityModalError.value = ''
  qualityForm.value = {
    video_resolucion: Number(cfg.resolution ?? 1080),
    video_fps: Number(cfg.fps ?? 20),
    video_bitrate_kbps: Number(cfg.bitrateKbps ?? 2500),
    video_preset: cfg.preset || 'veryfast',
  }
  aiForm.value = {
    ia_habilitada: Boolean(ai.enabled),
    selectedClasses: Array.isArray(ai.classes) && ai.classes.length > 0 ? [...ai.classes] : ['person', 'dog', 'cat', 'car'],
    ia_confianza_min: Number(ai.minConfidence ?? 0.5),
    ia_fps: Number(ai.fps ?? 1),
    gemini_habilitado: Boolean(ai.geminiEnabled),
  }
  selectedQualityModalPreset.value = detectPresetKey(cfg)
}

function closeQualityModal() {
  if (savingQuality.value) return
  qualityModalCam.value = null
  qualityModalError.value = ''
}

function applyQualityModalPreset(key) {
  selectedQualityModalPreset.value = key
  const found = qualityModalPresets.find((p) => p.key === key)
  if (found && found.resolution !== null) {
    qualityForm.value.video_resolucion = found.resolution
    qualityForm.value.video_fps = found.fps
    qualityForm.value.video_bitrate_kbps = found.bitrate
    qualityForm.value.video_preset = found.preset
  }
}

const estimatedModalMbPer15Min = computed(() => {
  return Math.round(((Number(qualityForm.value.video_bitrate_kbps) + 128) * 900) / 8192)
})

const estimatedModalGbPer24h = computed(() => {
  const gb = (((Number(qualityForm.value.video_bitrate_kbps) + 128) * 86400) / 8388608)
  return gb.toFixed(1)
})

async function saveQualityConfig() {
  const cam = qualityModalCam.value
  if (!cam || savingQuality.value) return
  savingQuality.value = true
  qualityModalError.value = ''

  try {
    const qualityPayload = {
      video_resolucion: Number(qualityForm.value.video_resolucion),
      video_fps: Number(qualityForm.value.video_fps),
      video_bitrate_kbps: Number(qualityForm.value.video_bitrate_kbps),
      video_preset: qualityForm.value.video_preset,
    }
    const aiPayload = {
      ia_habilitada: aiForm.value.ia_habilitada ? 1 : 0,
      ia_clases: aiForm.value.selectedClasses.join(','),
      ia_confianza_min: Number(aiForm.value.ia_confianza_min),
      ia_fps: Number(aiForm.value.ia_fps),
      gemini_habilitado: aiForm.value.gemini_habilitado ? 1 : 0,
    }

    await Promise.all([
      http.patch(`/transmisiones/${cam.id}/calidad`, qualityPayload),
      http.patch(`/transmisiones/${cam.id}/ia`, aiPayload),
    ])

    cam.videoConfig = {
      resolution: qualityPayload.video_resolucion,
      fps: qualityPayload.video_fps,
      bitrateKbps: qualityPayload.video_bitrate_kbps,
      preset: qualityPayload.video_preset,
    }
    cam.aiConfig = {
      enabled: aiForm.value.ia_habilitada,
      classes: [...aiForm.value.selectedClasses],
      minConfidence: aiPayload.ia_confianza_min,
      fps: aiPayload.ia_fps,
      geminiEnabled: aiForm.value.gemini_habilitado,
    }

    if (socket && socket.connected) {
      await new Promise((resolve) => {
        socket.emit('restart-camera-stream', { cameraId: cam.id }, resolve)
      })
    }

    showOnvifToast(`Configuración actualizada en "${cam.name}"`)
    qualityModalCam.value = null
  } catch (err) {
    qualityModalError.value = err.response?.data?.message || 'Error al guardar la configuración'
  } finally {
    savingQuality.value = false
  }
}
</script>

