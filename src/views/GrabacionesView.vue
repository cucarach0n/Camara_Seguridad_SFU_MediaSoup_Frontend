<template>
  <div class="w-full max-w-[1400px] mx-auto animate-[fade-in_0.5s_ease-out] flex flex-col h-[85vh]">
    <!-- Cabecera -->
    <div class="flex flex-wrap items-center justify-between gap-3 mb-6 shrink-0">
      <div class="flex items-center gap-3">
        <div class="p-2 bg-gradient-to-br from-rose-500 to-orange-500 rounded-lg shadow-lg shadow-rose-500/20">
          <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
        </div>
        <div>
          <h2 class="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-zinc-400">Archivo DVR Multipista</h2>
          <p class="text-zinc-500 text-sm font-medium">Línea de tiempo sincronizada para todas las cámaras</p>
        </div>
      </div>

      <button
        type="button"
        @click="chatOpen = true"
        class="px-3.5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-500 to-teal-500 hover:brightness-110 text-white shadow-lg shadow-indigo-500/20 transition flex items-center gap-1.5 cursor-pointer"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
        Asistente IA
      </button>
    </div>

    <!-- Estados de Carga / Vacío -->
    <div v-if="loading" class="flex-1 flex justify-center items-center">
      <svg class="animate-spin h-10 w-10 text-rose-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
    </div>
    
    <div v-else-if="error" class="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl flex items-center gap-3 font-medium shrink-0">
      <svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
      {{ error }}
    </div>
    
    <div v-else-if="Object.keys(groupedRecordings).length === 0" class="flex-1 flex flex-col items-center justify-center bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-3xl">
      <svg class="w-16 h-16 text-zinc-700 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
      <p class="text-zinc-500 font-medium text-lg">No hay grabaciones disponibles en el archivo.</p>
    </div>

    <!-- Interfaz Principal DVR Multipista -->
    <div v-else class="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
      
      <!-- Panel Izquierdo: Almanaque Mensual -->
      <div class="lg:w-80 flex flex-col gap-4 shrink-0 lg:h-full">
        <div class="bg-zinc-900/40 backdrop-blur-xl border border-white/5 rounded-3xl p-5 flex flex-col h-full shadow-2xl overflow-hidden">
          <!-- Título y acceso rápido -->
          <div class="flex items-center justify-between mb-4 shrink-0">
            <h3 class="text-white font-bold flex items-center gap-2">
              <svg class="w-4 h-4 text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
              Calendario DVR
            </h3>
            <button
              v-if="latestDate"
              @click="goToLatestDate"
              class="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-zinc-800/80 hover:bg-teal-500/20 text-zinc-300 hover:text-teal-300 border border-white/5 hover:border-teal-500/30 transition-colors cursor-pointer"
              title="Ir al día más reciente con grabaciones"
            >
              Más reciente
            </button>
          </div>

          <!-- Navegación de Mes -->
          <div class="flex items-center justify-between bg-zinc-950/60 border border-white/5 rounded-xl px-2 py-1.5 mb-3 shrink-0">
            <button
              @click="prevMonth"
              class="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/80 transition-colors cursor-pointer"
              title="Mes anterior"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path></svg>
            </button>
            <div class="text-center">
              <span class="text-sm font-bold text-white capitalize block leading-tight">{{ currentMonthLabel }}</span>
              <span class="text-[10px] text-zinc-500 font-medium">
                {{ monthActiveDaysCount }} {{ monthActiveDaysCount === 1 ? 'día con actividad' : 'días con actividad' }}
              </span>
            </div>
            <button
              @click="nextMonth"
              class="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/80 transition-colors cursor-pointer"
              title="Mes siguiente"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
            </button>
          </div>

          <!-- Cabecera de Días de la Semana -->
          <div class="grid grid-cols-7 gap-1 mb-1.5 shrink-0">
            <div
              v-for="dayName in weekDays"
              :key="dayName"
              class="text-center text-[10px] font-bold uppercase tracking-wider text-zinc-500 py-1"
            >
              {{ dayName }}
            </div>
          </div>

          <!-- Grilla del Mes -->
          <div class="grid grid-cols-7 gap-1.5 shrink-0">
            <div v-for="n in leadingEmptyDays" :key="'empty-' + n" class="aspect-square"></div>

            <button
              v-for="day in calendarDays"
              :key="day.dateStr"
              type="button"
              :disabled="!day.hasRecordings"
              @click="day.hasRecordings && selectDate(day.dateStr)"
              class="aspect-square rounded-xl flex flex-col items-center justify-center relative transition-all duration-200 border text-xs"
              :class="[
                selectedDate === day.dateStr
                  ? 'bg-teal-500/20 border-teal-500 text-teal-300 font-bold shadow-[0_0_12px_rgba(20,184,166,0.3)] cursor-pointer'
                  : day.hasRecordings
                    ? 'bg-zinc-950/60 border-white/10 text-zinc-200 hover:bg-zinc-800/90 hover:border-white/20 font-semibold cursor-pointer'
                    : 'bg-transparent border-transparent text-zinc-600/60 cursor-default',
                day.isToday && selectedDate !== day.dateStr ? 'ring-1 ring-white/20' : ''
              ]"
              :title="day.hasRecordings ? `${formatDate(day.dateStr)}: ${day.sourcesCount} fuente(s), ${day.clipsCount} fragmento(s)` : formatDate(day.dateStr)"
            >
              <span>{{ day.dayNumber }}</span>
              <span
                v-if="day.hasRecordings"
                class="w-1.5 h-1.5 rounded-full mt-0.5"
                :class="selectedDate === day.dateStr ? 'bg-teal-400' : 'bg-rose-500'"
              ></span>
            </button>
          </div>

          <!-- Resumen del Día Seleccionado -->
          <div v-if="selectedDate && selectedDaySummary" class="mt-4 pt-4 border-t border-white/5 flex-1 min-h-0 flex flex-col overflow-hidden">
            <div class="flex items-center justify-between mb-2 shrink-0">
              <span class="text-xs font-bold text-zinc-300">{{ formatDate(selectedDate) }}</span>
              <span class="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-400 border border-teal-500/20">
                {{ selectedDaySummary.totalClips }} {{ selectedDaySummary.totalClips === 1 ? 'clip' : 'clips' }}
              </span>
            </div>

            <div class="flex-1 overflow-y-auto custom-scrollbar pr-1 space-y-1.5">
              <button
                v-for="src in selectedDaySummary.sources"
                :key="src.key"
                type="button"
                @click="currentRecording = src.firstClip"
                class="w-full text-left px-3 py-2 rounded-xl border transition-colors flex items-center justify-between gap-2 cursor-pointer"
                :class="currentRecording && resolveRecordingTrack(currentRecording).key === src.key
                  ? 'bg-zinc-800/80 border-white/15 text-white'
                  : 'bg-zinc-950/40 border-white/5 text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200'"
              >
                <div class="flex items-center gap-1.5 min-w-0">
                  <span class="text-xs font-medium truncate">{{ src.name }}</span>
                  <span
                    v-if="src.deleted"
                    class="shrink-0 text-[9px] font-bold uppercase px-1 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30"
                  >
                    Elim.
                  </span>
                </div>
                <span class="text-[10px] font-mono text-zinc-500 shrink-0">{{ src.count }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Panel Central: Reproductor y Multipista -->
      <div class="flex-1 flex flex-col min-w-0 bg-zinc-900/40 backdrop-blur-xl border border-white/5 rounded-3xl p-1 sm:p-5 shadow-2xl relative h-full">
        
        <!-- Reproductor Superior -->
        <div class="flex-1 bg-black rounded-2xl overflow-hidden relative shadow-inner group flex items-center justify-center min-h-[250px]">
          <video 
            v-if="currentRecording && currentRecording.nombre_archivo" 
            ref="videoPlayer"
            :src="getVideoUrl(currentRecording)" 
            controls 
            autoplay 
            class="w-full h-full object-contain"
          ></video>
          <div v-else class="text-zinc-600 flex flex-col items-center gap-3 p-4 text-center">
            <svg class="w-16 h-16 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            <p class="font-medium text-sm">Selecciona un fragmento en cualquiera de las pistas de la línea de tiempo</p>
          </div>

          <!-- Metadatos Flotantes (Hover) -->
          <div v-if="currentRecording" class="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex justify-between items-start pointer-events-none">
            <div>
              <h4 class="text-white font-bold drop-shadow-md flex items-center gap-2">
                <span class="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
                {{ resolveRecordingTrack(currentRecording).label }}
              </h4>
              <p class="text-teal-400 text-xs font-mono drop-shadow-md">{{ new Date(currentRecording.creado_en).toLocaleString() }}</p>
            </div>
            <div class="flex gap-2 pointer-events-auto">
              <a v-if="currentRecording.subido_drive" :href="currentRecording.url_drive" target="_blank" class="w-8 h-8 flex items-center justify-center bg-blue-500/80 hover:bg-blue-500 text-white rounded-lg backdrop-blur-sm transition-colors shadow-lg" title="Ver en Google Drive">
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M22.016 16.518L15.342 5.011H8.694l6.674 11.507h6.648zm-16.143-6.52L2.52 16.516a2.002 2.002 0 00.17 2.016A2.004 2.004 0 004.385 19.5h13.31l-3.352-5.787H5.873zm3.795-1.272L13.018 3.53a2.008 2.008 0 00-1.742-1.03H4.632a2.004 2.004 0 00-1.745 1.026L10.51 16.52l-.842-7.794z"/></svg>
              </a>
              <a :href="getVideoUrl(currentRecording)" :download="currentRecording.nombre_archivo" class="w-8 h-8 flex items-center justify-center bg-zinc-800/80 hover:bg-zinc-700 text-white rounded-lg backdrop-blur-sm transition-colors shadow-lg" title="Descargar">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
              </a>
              <button @click="deleteGrabacion(currentRecording)" class="w-8 h-8 flex items-center justify-center bg-rose-500/80 hover:bg-rose-500 text-white rounded-lg backdrop-blur-sm transition-colors shadow-lg" title="Eliminar fragmento">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
              </button>
            </div>
          </div>
        </div>

        <!-- Información Inferior del video + Filtros IA -->
        <div class="mt-3 mb-2 shrink-0 flex flex-wrap items-center justify-between px-2 gap-3">
          <div class="flex items-center gap-4 flex-wrap">
            <span v-if="currentRecording" class="text-sm font-medium text-zinc-300">
              Tamaño: <span class="text-white font-mono">{{ formatBytes(currentRecording.tamanio_bytes) }}</span>
            </span>
            <span v-if="currentRecording && currentRecording.duracion_segundos" class="text-sm font-medium text-zinc-300">
              Duración: <span class="text-white font-mono">{{ formatTime(currentRecording.duracion_segundos) }}</span>
            </span>
            <span v-if="!currentRecording && selectedDate" class="text-sm text-zinc-500">
              Se seleccionó el día {{ formatDate(selectedDate) }}
            </span>
          </div>

          <!-- Filtros de Detección IA -->
          <div class="flex items-center gap-1.5 flex-wrap">
            <button
              v-for="cat in categoryFilters"
              :key="cat.value"
              type="button"
              @click="selectedCategory = cat.value"
              class="px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer flex items-center gap-1.5"
              :class="selectedCategory === cat.value
                ? cat.activeClass
                : 'bg-zinc-950/70 text-zinc-400 border-white/5 hover:text-zinc-200'"
            >
              <span v-if="cat.dotClass" class="w-1.5 h-1.5 rounded-full" :class="cat.dotClass"></span>
              <span>{{ cat.label }}</span>
              <span v-if="dayCategoryCounts[cat.value] > 0" class="font-mono text-[10px] opacity-80">{{ dayCategoryCounts[cat.value] }}</span>
            </button>
          </div>
          
          <div class="flex items-center gap-3">
            <svg class="w-4 h-4 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7"></path></svg>
            <input 
              type="range" 
              min="1" 
              max="24" 
              step="1" 
              v-model="zoomLevel"
              class="w-24 sm:w-32 accent-teal-500 cursor-pointer"
              title="Ajustar zoom de la línea de tiempo"
            >
            <span class="text-xs text-zinc-500 font-mono font-bold w-8 text-right">{{ zoomLevel }}x</span>
          </div>
        </div>

        <!-- Tira de Eventos IA del Clip Actual (salto al segundo exacto) -->
        <div v-if="currentRecording && filteredClipDetections.length > 0" class="mb-2.5 px-2 shrink-0">
          <div class="flex items-center gap-2 overflow-x-auto custom-scrollbar pb-1.5">
            <span class="text-[10px] font-bold uppercase tracking-wider text-zinc-400 shrink-0">Eventos IA ({{ filteredClipDetections.length }}):</span>
            <button
              v-for="det in filteredClipDetections"
              :key="det.id"
              type="button"
              @click="jumpToDetection(det)"
              class="shrink-0 flex items-center gap-2 bg-zinc-950/90 hover:bg-zinc-800 border rounded-xl px-2 py-1 transition cursor-pointer"
              :class="activeDetectionId === det.id ? 'border-teal-400 ring-1 ring-teal-400/50' : 'border-white/10'"
              :title="`Saltar a ${formatTime(det.segundo_offset || 0)} (${translateLabel(det.clase)} · ${Math.round(det.confianza * 100)}%)`"
            >
              <img
                v-if="det.tiene_imagen || det.snapshot_ruta"
                :src="getSnapshotUrl(det)"
                alt="Detección"
                class="w-9 h-6 rounded object-cover border border-white/10 bg-black"
              />
              <div class="text-left leading-tight">
                <div class="flex items-center gap-1">
                  <span class="w-1.5 h-1.5 rounded-full" :class="getCategoryDotClass(det.categoria)"></span>
                  <span class="text-[11px] font-bold text-zinc-100">{{ translateLabel(det.clase) }}</span>
                  <span class="text-[10px] font-mono text-zinc-400">{{ Math.round(det.confianza * 100) }}%</span>
                </div>
                <div class="text-[10px] font-mono text-teal-400">{{ formatOffsetClock(det.segundo_offset) }} · {{ new Date(det.detectado_en).toLocaleTimeString() }}</div>
              </div>
            </button>
          </div>
        </div>

        <!-- Timeline Multipista -->
        <div ref="timelineContainer" class="relative shrink-0 border border-white/5 bg-zinc-950 rounded-xl overflow-x-auto custom-scrollbar">
          <div class="flex flex-col relative pb-6 pt-2" :style="{ minWidth: `max(600px, ${zoomLevel * 100}%)` }">
            
            <!-- Marcas de Horas y Minutos (Background Grid) -->
            <div class="absolute inset-y-0 left-[120px] right-2 pointer-events-none z-0 flex justify-between">
              <!-- Dividimos 24 horas en intervalos de 5 minutos: 24 * 12 = 288 intervalos (+1 para cerrar) = 289 lineas -->
              <div v-for="i in 289" :key="'grid-'+i" class="h-full w-[1px] relative" 
                   :class="(i-1) % 12 === 0 ? 'bg-zinc-600/80' : ((i-1) % 3 === 0 ? 'bg-zinc-700/50' : 'bg-zinc-800/30')">
                
                <!-- Hora en punto (00, 01, 02...) siempre visible -->
                <span v-if="(i-1) % 12 === 0" class="absolute bottom-0 -translate-x-1/2 text-[11px] font-bold font-mono text-zinc-300 drop-shadow-md bg-zinc-950/80 px-1 rounded z-10">
                  {{ Math.floor((i-1) / 12).toString().padStart(2, '0') }}:00
                </span>
                
                <!-- Minutos (15, 30, 45) visibles con zoom intermedio -->
                <span v-else-if="(i-1) % 3 === 0 && zoomLevel >= 2" class="absolute bottom-5 -translate-x-1/2 text-[9px] font-mono text-zinc-500 bg-zinc-950/60 px-1 rounded">
                  {{ Math.floor((i-1) / 12).toString().padStart(2, '0') }}:{{ (((i-1) % 12) * 5).toString().padStart(2, '0') }}
                </span>

                <!-- Minutos detallados (05, 10, 20...) visibles con alto zoom -->
                <span v-else-if="zoomLevel >= 8" class="absolute bottom-8 -translate-x-1/2 text-[8px] font-mono text-zinc-600/70 bg-zinc-950/40 px-[2px] rounded">
                  {{ Math.floor((i-1) / 12).toString().padStart(2, '0') }}:{{ (((i-1) % 12) * 5).toString().padStart(2, '0') }}
                </span>
              </div>
            </div>

            <!-- Pistas (Tracks) por Cámara (agrupadas por trackKey único para evitar sobreposiciones) -->
            <div v-if="selectedDate && groupedRecordings[selectedDate]" class="relative z-10 flex flex-col gap-1 px-2">
              <div 
                v-for="(track, trackKey) in groupedRecordings[selectedDate]" 
                :key="'track-' + trackKey"
                class="flex h-14 items-center w-full"
              >
                <!-- Etiqueta de la Cámara -->
                <div
                  class="w-[110px] shrink-0 pr-2 border-r border-white/10 flex flex-col justify-center leading-tight pt-3"
                  :title="track.label"
                >
                  <span class="truncate text-xs font-bold" :class="track.deleted ? 'text-amber-300/80' : 'text-zinc-400'">
                    {{ track.baseName }}
                  </span>
                  <span v-if="track.deleted" class="text-[9px] font-semibold uppercase tracking-wide text-amber-400/70">
                    Eliminada
                  </span>
                </div>
                
                <!-- Pista de 24 horas en 2 carriles independientes: puntos IA arriba, video 100% despejado abajo -->
                <div class="flex-1 relative h-full mx-2 group">
                  <!-- Carril Superior: Puntos de Detecciones IA (agrupados dinámicamente según zoom) -->
                  <div class="absolute top-0.5 inset-x-0 h-4 z-30 pointer-events-none">
                    <button
                      v-for="marker in getTrackMarkerClusters(track)"
                      :key="marker.key"
                      type="button"
                      @click.stop="selectDetectionFromTimeline(marker.primaryDet, track.recordings)"
                      class="pointer-events-auto absolute top-1/2 -translate-y-1/2 -translate-x-1/2 rounded-full cursor-pointer transition-transform duration-150 hover:scale-150 hover:z-40 shadow"
                      :class="getClusterMarkerClass(marker)"
                      :style="{ left: marker.leftPercent + '%' }"
                      :title="marker.tooltip"
                    ></button>
                  </div>

                  <!-- Carril Inferior: Fondo de la pista de video -->
                  <div class="absolute top-5 bottom-1.5 inset-x-0 bg-white/[0.02] rounded border border-white/5 transition-colors group-hover:bg-white/[0.04]"></div>
                  
                  <!-- Bloques de Grabación (100% despejados y clickeables) -->
                  <div 
                    v-for="g in track.recordings" 
                    :key="g.id"
                    @click="currentRecording = g"
                    class="absolute top-[22px] bottom-2 rounded-sm cursor-pointer transition-all duration-200 border shadow-sm min-w-[4px]"
                    :class="currentRecording?.id === g.id ? 'bg-teal-500 border-teal-300 z-20 shadow-[0_0_12px_rgba(20,184,166,0.8)] scale-y-110' : 'bg-rose-500/80 border-rose-400/50 hover:bg-rose-400 z-10 hover:z-20 hover:scale-y-105'"
                    :style="{ left: getLeftPercent(g) + '%', width: getWidthPercent(g) + '%' }"
                    :title="`${track.label} · ${new Date(g.creado_en).toLocaleTimeString()} (${formatTime(g.duracion_segundos)})`"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>

    <!-- Panel lateral Chat IA de Seguridad -->
    <GeminiChatDrawer
      :open="chatOpen"
      :fecha-contexto="selectedDate || ''"
      @close="chatOpen = false"
      @open-detection="openDetectionImage"
    />
  </div>
</template>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  height: 8px;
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
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { http } from '../api/http'
import { useAuthStore } from '../stores/auth.store'
import GeminiChatDrawer from '../components/GeminiChatDrawer.vue'

const route = useRoute()
const authStore = useAuthStore()
const backendBaseUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000'
const chatOpen = ref(false)
const openDetectionImage = (id) => {
  window.open(`${backendBaseUrl}/api/detecciones/imagen/${id}?token=${authStore.token}`, '_blank')
}
const grabaciones = ref([])
const loading = ref(true)
const error = ref('')

const groupedRecordings = ref({}) // { 'YYYY-MM-DD': { [trackKey]: { key, baseName, label, deleted, transmisionId, recordings } } }
const selectedDate = ref(null)
const currentRecording = ref(null)
const videoPlayer = ref(null)
const zoomLevel = ref(1)
const timelineContainer = ref(null)

// Estado de detecciones IA (YOLO)
const dayDetections = ref([])
const clipDetections = ref([])
const selectedCategory = ref('all')
const activeDetectionId = ref(null)
const pendingSeekSeconds = ref(null)

const categoryFilters = [
  { value: 'all', label: 'Todos', dotClass: '', activeClass: 'bg-zinc-800 text-white border-white/20' },
  { value: 'persona', label: 'Personas', dotClass: 'bg-teal-400', activeClass: 'bg-teal-500/20 text-teal-300 border-teal-500/40' },
  { value: 'animal', label: 'Animales', dotClass: 'bg-amber-400', activeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/40' },
  { value: 'vehiculo', label: 'Vehículos', dotClass: 'bg-purple-400', activeClass: 'bg-purple-500/20 text-purple-300 border-purple-500/40' },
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

const translateLabel = (cls) => labelTranslations[cls] || cls || 'Objeto'

const getCategoryDotClass = (cat) => {
  if (cat === 'persona') return 'bg-teal-400'
  if (cat === 'animal') return 'bg-amber-400'
  if (cat === 'vehiculo') return 'bg-purple-400'
  return 'bg-zinc-400'
}

const getCategoryMarkerColor = (cat) => {
  if (cat === 'persona') return 'bg-cyan-400'
  if (cat === 'animal') return 'bg-amber-400'
  if (cat === 'vehiculo') return 'bg-purple-400'
  return 'bg-zinc-300'
}

const getClusterMarkerClass = (marker) => {
  const classes = [
    getCategoryMarkerColor(marker.primaryDet.categoria),
    marker.count > 1 ? 'w-2.5 h-2.5' : 'w-2 h-2',
  ]
  if (marker.isActive) {
    classes.push('scale-150 ring-2 ring-white z-40')
  } else if (marker.hasHighRisk) {
    classes.push('ring-2 ring-red-500 shadow-[0_0_8px_rgba(239,68,68,0.85)] z-30')
  } else {
    classes.push('ring-1 ring-zinc-950')
  }
  if (marker.allFalseAlarms) {
    classes.push('opacity-35')
  }
  return classes
}

const RISK_PRIORITY = { critico: 4, alto: 3, medio: 2, bajo: 1 }

/**
 * Agrupa marcadores IA de una pista por proximidad horizontal según zoomLevel (Opción B).
 * Al acercar el zoom, los grupos se despliegan automáticamente en puntos individuales.
 */
const getTrackMarkerClusters = (track) => {
  const dets = getDetectionsForTrack(track)
  if (dets.length === 0) return []

  const itemsWithPos = dets
    .map((det) => ({ det, pos: getDetectionLeftPercent(det) }))
    .sort((a, b) => a.pos - b.pos)

  const threshold = 0.65 / Math.max(1, Number(zoomLevel.value) || 1)
  const rawClusters = []

  for (const entry of itemsWithPos) {
    const last = rawClusters[rawClusters.length - 1]
    if (last && entry.pos - last.startPos <= threshold) {
      last.entries.push(entry)
      last.endPos = entry.pos
    } else {
      rawClusters.push({
        startPos: entry.pos,
        endPos: entry.pos,
        entries: [entry],
      })
    }
  }

  return rawClusters.map((c) => {
    const items = c.entries.map((e) => e.det)
    const count = items.length
    const hasHighRisk = items.some((d) => d.gemini_riesgo === 'alto' || d.gemini_riesgo === 'critico')
    const allFalseAlarms = items.every((d) => d.gemini_falsa_alarma === true)
    const isActive = items.some((d) => d.id === activeDetectionId.value)

    // Priorizar el evento de mayor riesgo Gemini (y que no sea falsa alarma) al hacer clic
    let primaryDet = items[0]
    let bestRank = -1
    for (const d of items) {
      const rank = (d.gemini_falsa_alarma === true ? 0 : 10) + (RISK_PRIORITY[d.gemini_riesgo] || 0)
      if (rank > bestRank) {
        bestRank = rank
        primaryDet = d
      }
    }

    let tooltip = ''
    if (count === 1) {
      const d = primaryDet
      const timeStr = new Date(d.detectado_en).toLocaleTimeString()
      const riskStr = d.gemini_riesgo ? ` · Riesgo ${d.gemini_riesgo}` : ''
      const summaryStr = d.gemini_resumen ? ` — ${d.gemini_resumen}` : ''
      tooltip = `${translateLabel(d.clase)} (${Math.round(d.confianza * 100)}%) · ${timeStr}${riskStr}${summaryStr}`
    } else {
      const firstTime = new Date(items[0].detectado_en).toLocaleTimeString()
      const lastTime = new Date(items[items.length - 1].detectado_en).toLocaleTimeString()
      const riskNote = hasHighRisk ? ' · ⚠ Alerta de riesgo' : ''
      tooltip = `${count} detecciones (${firstTime} – ${lastTime})${riskNote} · Clic para saltar`
    }

    return {
      key: `cluster-${items[0].id}-${count}`,
      leftPercent: (c.startPos + c.endPos) / 2,
      count,
      primaryDet,
      hasHighRisk,
      allFalseAlarms,
      isActive,
      tooltip,
    }
  })
}

const dayCategoryCounts = computed(() => {
  const counts = { all: dayDetections.value.length, persona: 0, animal: 0, vehiculo: 0 }
  for (const d of dayDetections.value) {
    if (counts[d.categoria] !== undefined) counts[d.categoria]++
  }
  return counts
})

const filteredClipDetections = computed(() => {
  if (selectedCategory.value === 'all') return clipDetections.value
  return clipDetections.value.filter((d) => d.categoria === selectedCategory.value)
})

/**
 * Resuelve la pista única de una grabación evitando mezclar cámaras eliminadas o nombres repetidos.
 * - Cámaras activas o soft-deleted: agrupadas por `cam_<transmision_id>`.
 * - Grabaciones huérfanas antiguas (transmision_id === null): rescatadas por ID desde `nombre_archivo`.
 * - Grabaciones de webcam: agrupadas por `web_user_<user_id>`.
 */
const resolveRecordingTrack = (g) => {
  if (!g) {
    return { key: 'unknown', baseName: 'Transmisión Web', label: 'Transmisión Web', deleted: false, transmisionId: null }
  }

  if (g.transmision_id && g.transmision) {
    const isDeleted = Number(g.transmision.eliminada) === 1
    const baseName = g.transmision.nombre || g.camara_nombre || `Cámara #${g.transmision_id}`
    return {
      key: `cam_${g.transmision_id}`,
      baseName,
      label: isDeleted ? `${baseName} (Eliminada)` : baseName,
      deleted: isDeleted,
      transmisionId: Number(g.transmision_id),
    }
  }

  // Rescate de grabaciones ya huérfanas antes del soft-delete: rec__rtsp-14__14__1__20261204_150000.mp4
  const parts = String(g.nombre_archivo || '').split('__')
  const legacyTid = parts.length >= 5 && parts[2] !== 'NA' && /^\d+$/.test(parts[2])
    ? Number(parts[2])
    : (g.transmision_id ? Number(g.transmision_id) : null)

  if (legacyTid) {
    const baseName = g.camara_nombre || `Cámara #${legacyTid}`
    return {
      key: `orphan_cam_${legacyTid}`,
      baseName,
      label: `${baseName} (Eliminada)`,
      deleted: true,
      transmisionId: legacyTid,
    }
  }

  const baseName = g.camara_nombre || 'Transmisión Web'
  return {
    key: `web_user_${g.user_id || 0}`,
    baseName,
    label: baseName,
    deleted: false,
    transmisionId: null,
  }
}

const getDetectionsForTrack = (track) => {
  return dayDetections.value.filter((d) => {
    if (selectedCategory.value !== 'all' && d.categoria !== selectedCategory.value) return false
    if (track.transmisionId != null && d.transmision_id != null) {
      return Number(d.transmision_id) === Number(track.transmisionId)
    }
    const detCamName = d.transmision_nombre || 'Transmisión Web'
    return detCamName === track.baseName
  })
}

const getDetectionLeftPercent = (det) => {
  const date = new Date(det.detectado_en)
  const totalSecondsInDay = 24 * 60 * 60
  const secondsFromMidnight = date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds()
  return (secondsFromMidnight / totalSecondsInDay) * 100
}

const getSnapshotUrl = (det) => {
  if (!det || !det.id) return ''
  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000'
  return `${backendUrl}/api/detecciones/imagen/${det.id}?token=${authStore.token}`
}

const formatOffsetClock = (sec) => {
  const s = Math.max(0, Number(sec) || 0)
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`
}

const fetchDayDetections = async (dateStr) => {
  if (!dateStr) {
    dayDetections.value = []
    return
  }
  try {
    const res = await http.get('/detecciones', { params: { fecha: dateStr } })
    dayDetections.value = Array.isArray(res.data) ? res.data : []
  } catch {
    dayDetections.value = []
  }
}

const fetchClipDetections = async (rec) => {
  if (!rec?.id) {
    clipDetections.value = []
    return
  }
  try {
    const res = await http.get(`/detecciones/grabacion/${rec.id}`)
    clipDetections.value = Array.isArray(res.data) ? res.data : []
  } catch {
    clipDetections.value = []
  }
}

const jumpToDetection = (det) => {
  activeDetectionId.value = det.id
  const offset = Math.max(0, Number(det.segundo_offset) || 0)
  if (videoPlayer.value) {
    try {
      videoPlayer.value.currentTime = offset
      videoPlayer.value.play().catch(() => {})
    } catch {}
  }
}

const selectDetectionFromTimeline = (det, trackRecordings) => {
  activeDetectionId.value = det.id
  let targetRec = det.grabacion_id ? trackRecordings.find((r) => r.id === det.grabacion_id) : null
  if (!targetRec) {
    const detTs = new Date(det.detectado_en).getTime()
    targetRec = trackRecordings.find((r) => {
      const start = new Date(r.creado_en).getTime()
      const end = start + ((r.duracion_segundos || 900) + 2) * 1000
      return detTs >= start && detTs <= end
    })
  }
  if (!targetRec) return

  const offset = det.segundo_offset != null
    ? Math.max(0, Number(det.segundo_offset))
    : Math.max(0, Math.floor((new Date(det.detectado_en).getTime() - new Date(targetRec.creado_en).getTime()) / 1000))

  if (currentRecording.value?.id === targetRec.id) {
    jumpToDetection({ ...det, segundo_offset: offset })
  } else {
    pendingSeekSeconds.value = offset
    currentRecording.value = targetRec
  }
}

// Estado del almanaque mensual
const now = new Date()
const calendarYear = ref(now.getFullYear())
const calendarMonth = ref(now.getMonth()) // 0 - 11
const weekDays = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do']

const currentMonthLabel = computed(() => {
  return new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' }).format(
    new Date(calendarYear.value, calendarMonth.value, 1)
  )
})

const leadingEmptyDays = computed(() => {
  const firstDay = new Date(calendarYear.value, calendarMonth.value, 1).getDay()
  return (firstDay + 6) % 7 // Lunes = 0 ... Domingo = 6
})

const calendarDays = computed(() => {
  const year = calendarYear.value
  const month = calendarMonth.value
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const today = new Date()
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

  const days = []
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    const tracks = groupedRecordings.value[dateStr]
    const sourcesCount = tracks ? Object.keys(tracks).length : 0
    const clipsCount = tracks ? Object.values(tracks).reduce((acc, t) => acc + t.recordings.length, 0) : 0

    days.push({
      dayNumber: d,
      dateStr,
      hasRecordings: sourcesCount > 0,
      sourcesCount,
      clipsCount,
      isToday: dateStr === todayStr
    })
  }
  return days
})

const monthActiveDaysCount = computed(() => {
  return calendarDays.value.filter(d => d.hasRecordings).length
})

const latestDate = computed(() => {
  const dates = Object.keys(groupedRecordings.value).sort((a, b) => new Date(b) - new Date(a))
  return dates.length > 0 ? dates[0] : null
})

const selectedDaySummary = computed(() => {
  if (!selectedDate.value || !groupedRecordings.value[selectedDate.value]) return null
  const tracks = groupedRecordings.value[selectedDate.value]
  let totalClips = 0
  const sources = Object.values(tracks).map((track) => {
    totalClips += track.recordings.length
    return {
      key: track.key,
      name: track.baseName,
      deleted: track.deleted,
      count: track.recordings.length,
      firstClip: track.recordings[track.recordings.length - 1],
    }
  })
  return { sources, totalClips }
})

const prevMonth = () => {
  if (calendarMonth.value === 0) {
    calendarMonth.value = 11
    calendarYear.value -= 1
  } else {
    calendarMonth.value -= 1
  }
}

const nextMonth = () => {
  if (calendarMonth.value === 11) {
    calendarMonth.value = 0
    calendarYear.value += 1
  } else {
    calendarMonth.value += 1
  }
}

const goToLatestDate = () => {
  if (latestDate.value) {
    selectDate(latestDate.value, true)
  }
}

watch(zoomLevel, (newZoom, oldZoom) => {
  if (!timelineContainer.value) return
  
  const el = timelineContainer.value
  let centerPercent;

  if (currentRecording.value) {
    // Si hay un video seleccionado, forzamos el centro en ese video
    const leftP = getLeftPercent(currentRecording.value)
    const widthP = getWidthPercent(currentRecording.value)
    centerPercent = (leftP + widthP / 2) / 100
  } else {
    // Si no, mantenemos el centro de lo que el usuario estaba mirando
    const scrollCenterPx = el.scrollLeft + el.clientWidth / 2
    centerPercent = scrollCenterPx / el.scrollWidth
  }
  
  // Al quitar la transición CSS, el ancho cambia inmediatamente en el siguiente tick del DOM
  nextTick(() => {
    el.scrollLeft = (centerPercent * el.scrollWidth) - (el.clientWidth / 2)
  })
})

watch(selectedDate, (newDate) => {
  fetchDayDetections(newDate)
})

watch(currentRecording, (newRec) => {
  fetchClipDetections(newRec)
  if (!newRec || !timelineContainer.value) return
  
  const el = timelineContainer.value
  const leftP = getLeftPercent(newRec)
  const widthP = getWidthPercent(newRec)
  const centerPercent = (leftP + widthP / 2) / 100
  
  // Auto-scroll suave para centrar el video cuando se selecciona
  el.scrollTo({
    left: (centerPercent * el.scrollWidth) - (el.clientWidth / 2),
    behavior: 'smooth'
  })

  if (pendingSeekSeconds.value !== null) {
    const targetSec = pendingSeekSeconds.value
    pendingSeekSeconds.value = null
    nextTick(() => {
      const player = videoPlayer.value
      if (!player) return
      const applySeek = () => {
        player.currentTime = targetSec
        player.play().catch(() => {})
      }
      if (player.readyState >= 1) {
        applySeek()
      } else {
        player.addEventListener('loadedmetadata', applySeek, { once: true })
      }
    })
  }
})

onMounted(async () => {
  try {
    const res = await http.get('/grabaciones')
    grabaciones.value = res.data
    processRecordings()

    // Soporte de enlace directo desde Galería (/grabaciones?grabacionId=X&t=Y)
    const targetGrabId = Number(route.query.grabacionId)
    if (targetGrabId) {
      const targetRec = grabaciones.value.find((g) => Number(g.id) === targetGrabId)
      if (targetRec) {
        const d = new Date(targetRec.creado_en)
        const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
        selectDate(dateStr, true)
        const seekSec = Math.max(0, Number(route.query.t) || 0)
        if (seekSec > 0) pendingSeekSeconds.value = seekSec
        currentRecording.value = targetRec
      }
    }
  } catch (err) {
    error.value = 'No se pudieron cargar las grabaciones'
  } finally {
    loading.value = false
  }
})

// Agrupar por Fecha y luego por trackKey único (sin mezclar cámaras eliminadas ni nombres repetidos)
const processRecordings = () => {
  const groups = {}
  
  // Ordenar ascendentemente para renderizar los bloques en orden cronológico real en cada pista
  const sortedGrabs = [...grabaciones.value].sort((a, b) => new Date(a.creado_en) - new Date(b.creado_en))
  
  sortedGrabs.forEach(g => {
    const d = new Date(g.creado_en)
    const dateStr = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
    const trackInfo = resolveRecordingTrack(g)
    
    if (!groups[dateStr]) groups[dateStr] = {}
    if (!groups[dateStr][trackInfo.key]) {
      groups[dateStr][trackInfo.key] = {
        ...trackInfo,
        recordings: [],
      }
    }
    
    groups[dateStr][trackInfo.key].recordings.push(g)
  })
  
  groupedRecordings.value = groups

  // Mantener fecha seleccionada si aún tiene grabaciones; si no, elegir la más reciente
  const dates = Object.keys(groups).sort((a, b) => new Date(b) - new Date(a))
  if (dates.length > 0) {
    const targetDate = selectedDate.value && groups[selectedDate.value] ? selectedDate.value : dates[0]
    selectDate(targetDate, true)
  } else {
    selectedDate.value = null
    currentRecording.value = null
  }
}

const selectDate = (dateStr, syncCalendar = false) => {
  selectedDate.value = dateStr
  currentRecording.value = null

  if (syncCalendar && dateStr) {
    const [year, month] = dateStr.split('-').map(Number)
    calendarYear.value = year
    calendarMonth.value = month - 1
  }
  
  // Auto-seleccionar el video más reciente de la primera pista en ese día
  const tracks = groupedRecordings.value[dateStr]
  if (tracks) {
    const firstTrack = Object.values(tracks)[0]
    if (firstTrack && firstTrack.recordings.length > 0) {
      currentRecording.value = firstTrack.recordings[firstTrack.recordings.length - 1]
    }
  }
}

// Timeline calculations (0% to 100% for a 24h day)
const getLeftPercent = (g) => {
  const date = new Date(g.creado_en)
  const totalSecondsInDay = 24 * 60 * 60
  const secondsFromMidnight = date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds()
  return (secondsFromMidnight / totalSecondsInDay) * 100
}

const getWidthPercent = (g) => {
  // Usar la duración real; si es 0/desconocida usar 60s para no inventar 15 minutos ni provocar solapamientos falsos.
  // La visibilidad mínima clickeable la garantiza min-w-[4px] en CSS sin distorsionar la escala temporal.
  const dur = g.duracion_segundos && g.duracion_segundos > 0 ? g.duracion_segundos : 60
  const totalSecondsInDay = 24 * 60 * 60
  const left = getLeftPercent(g)
  const percent = (dur / totalSecondsInDay) * 100
  return Math.min(percent, Math.max(0.01, 100 - left))
}

const getVideoUrl = (g) => {
  if (!g || !g.id) return ''
  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000'
  return `${backendUrl}/api/grabaciones/stream/${g.id}?token=${authStore.token}`
}

const deleteGrabacion = async (g) => {
  if (!confirm('¿Estás seguro de que deseas eliminar esta grabación de forma permanente? Esto también la borrará de Google Drive.')) return
  
  try {
    await http.delete(`/grabaciones/${g.id}`)
    grabaciones.value = grabaciones.value.filter(rec => rec.id !== g.id)
    if (currentRecording.value?.id === g.id) currentRecording.value = null
    processRecordings() 
  } catch (err) {
    console.error('Error eliminando grabación:', err)
    alert('Hubo un error al eliminar la grabación')
  }
}

const formatBytes = (bytes) => {
  if (!bytes) return 'N/A'
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const formatTime = (seconds) => {
  if (seconds === null || seconds === undefined) return 'N/A'
  if (seconds === 0) return 'Desconocida'
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (h > 0) return `${h}h ${m}m ${s}s`
  if (m > 0) return `${m}m ${s}s`
  return `${s}s`
}

const formatDate = (dateStr) => {
  const [year, month, day] = dateStr.split('-')
  return `${day}/${month}/${year}`
}
</script>
