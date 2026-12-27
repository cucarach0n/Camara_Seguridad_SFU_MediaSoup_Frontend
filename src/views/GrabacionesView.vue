<template>
  <div class="w-full max-w-[1400px] mx-auto animate-[fade-in_0.5s_ease-out] flex flex-col min-h-0 lg:h-[calc(100vh-110px)] pb-6 lg:pb-0">
    <!-- Cabecera -->
    <div class="flex flex-wrap items-center justify-between gap-2 sm:gap-3 mb-3 lg:mb-5 shrink-0">
      <div class="flex items-center gap-2.5 sm:gap-3 min-w-0">
        <div class="p-1.5 sm:p-2 bg-gradient-to-br from-rose-500 to-orange-500 rounded-lg shadow-lg shadow-rose-500/20 shrink-0">
          <svg class="w-5 h-5 sm:w-6 sm:h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
        </div>
        <div class="min-w-0">
          <h2 class="text-xl sm:text-2xl lg:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-zinc-400 truncate">Archivo DVR Multipista</h2>
          <p class="hidden sm:block text-zinc-500 text-xs sm:text-sm font-medium">Línea de tiempo sincronizada para todas las cámaras</p>
        </div>
      </div>

      <button
        type="button"
        @click="chatOpen = true"
        class="px-3 sm:px-3.5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-500 to-teal-500 hover:brightness-110 text-white shadow-lg shadow-indigo-500/20 transition flex items-center gap-1.5 cursor-pointer shrink-0"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
        <span>Asistente IA</span>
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
    
    <div v-else-if="!hasAnyRecordings" class="flex-1 flex flex-col items-center justify-center bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-3xl">
      <svg class="w-16 h-16 text-zinc-700 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
      <p class="text-zinc-500 font-medium text-lg">No hay grabaciones disponibles en el archivo.</p>
    </div>

    <!-- Interfaz Principal DVR Multipista -->
    <div v-else class="flex-1 flex flex-col lg:flex-row gap-3 lg:gap-6 min-h-0">

      <!-- Barra de Fecha Rápida (solo móvil/tablet < lg): permite ver el video arriba sin scroll -->
      <div class="lg:hidden flex flex-col gap-2 shrink-0">
        <div class="flex items-center justify-between gap-1.5 bg-zinc-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-1.5 shadow-lg">
          <button
            type="button"
            :disabled="!prevActiveDate"
            @click="prevActiveDate && selectDate(prevActiveDate)"
            class="w-10 h-10 rounded-xl flex items-center justify-center text-zinc-300 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
            title="Día anterior con grabaciones"
            aria-label="Día anterior con grabaciones"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7"></path></svg>
          </button>

          <button
            type="button"
            @click="mobileCalendarOpen = true"
            class="flex-1 min-w-0 h-10 px-3 rounded-xl bg-zinc-950/70 hover:bg-zinc-800/90 border border-white/10 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            title="Abrir calendario DVR"
          >
            <svg class="w-4 h-4 text-teal-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
            <span class="text-xs sm:text-sm font-bold text-white truncate">
              {{ selectedDate ? formatDate(selectedDate) : 'Seleccionar fecha' }}
            </span>
            <span
              v-if="selectedDaySummary"
              class="px-1.5 py-0.5 rounded-md bg-teal-500/15 text-teal-300 border border-teal-500/25 text-[10px] font-mono font-bold shrink-0"
            >
              {{ selectedDaySummary.totalClips }}
            </span>
            <svg class="w-3.5 h-3.5 text-zinc-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
          </button>

          <button
            type="button"
            :disabled="!nextActiveDate"
            @click="nextActiveDate && selectDate(nextActiveDate)"
            class="w-10 h-10 rounded-xl flex items-center justify-center text-zinc-300 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
            title="Día siguiente con grabaciones"
            aria-label="Día siguiente con grabaciones"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7"></path></svg>
          </button>

          <button
            v-if="latestDate && selectedDate !== latestDate"
            type="button"
            @click="goToLatestDate"
            class="h-10 px-2.5 rounded-xl bg-teal-500/15 hover:bg-teal-500/25 border border-teal-500/30 text-[11px] font-bold text-teal-300 transition-colors cursor-pointer shrink-0"
            title="Ir al día más reciente"
          >
            Reciente
          </button>
        </div>

        <!-- Badges compactos del día en móvil (Postproceso IA y Continuidad) -->
        <div
          v-if="(dayPostprocesoStats.total > 0 || dayContinuity)"
          class="flex items-center gap-2 px-1 flex-wrap text-[10px]"
        >
          <span
            v-if="dayPostprocesoStats.total > 0"
            class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-zinc-900/80 border border-white/10 text-zinc-300 font-mono"
          >
            <span
              class="w-1.5 h-1.5 rounded-full"
              :class="dayPostprocesoStats.porcentaje >= 100 ? 'bg-emerald-400' : dayPostprocesoStats.enProceso > 0 ? 'bg-cyan-400 animate-ping' : 'bg-indigo-400'"
            ></span>
            IA {{ dayPostprocesoStats.porcentaje }}%
          </span>
          <button
            v-if="dayContinuity"
            type="button"
            @click="mobileCalendarOpen = true"
            class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-zinc-900/80 border border-white/10 text-zinc-300 font-mono cursor-pointer"
          >
            <span
              class="w-1.5 h-1.5 rounded-full"
              :class="dayContinuity.globalSlaPercent >= 99.5 ? 'bg-emerald-400' : dayContinuity.globalSlaPercent >= 95 ? 'bg-amber-400' : 'bg-rose-400'"
            ></span>
            SLA {{ dayContinuity.globalSlaPercent.toFixed(1) }}%
            <span v-if="dayContinuity.totalGaps > 0" class="text-amber-300">· {{ dayContinuity.totalGaps }}h</span>
          </button>
        </div>
      </div>

      <!-- Panel Izquierdo (Escritorio >= lg) / Bottom Sheet (Móvil < lg): Almanaque Mensual -->
      <Teleport to="body" :disabled="isDesktopLg">
        <div
          v-if="isDesktopLg || mobileCalendarOpen"
          :class="isDesktopLg
            ? 'lg:w-80 flex flex-col gap-4 shrink-0 lg:h-full'
            : 'fixed inset-0 z-[60] bg-black/75 backdrop-blur-sm flex items-end justify-center'"
          @click.self="!isDesktopLg && (mobileCalendarOpen = false)"
        >
          <div
            class="flex flex-col shadow-2xl overflow-hidden"
            :class="isDesktopLg
              ? 'bg-zinc-900/40 backdrop-blur-xl border border-white/5 rounded-3xl p-5 h-full w-full'
              : 'w-full max-w-lg max-h-[86dvh] bg-zinc-950 border-t border-white/15 rounded-t-3xl p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] overflow-y-auto'"
          >
            <!-- Manija visual en Bottom Sheet móvil -->
            <div v-if="!isDesktopLg" class="flex justify-center pb-2 -mt-1">
              <span class="w-10 h-1 rounded-full bg-white/20"></span>
            </div>

            <!-- Título y acceso rápido -->
            <div class="flex items-center justify-between mb-4 shrink-0 gap-2">
              <h3 class="text-white font-bold flex items-center gap-2">
                <svg class="w-4 h-4 text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                Calendario DVR
              </h3>
              <div class="flex items-center gap-1.5">
                <button
                  v-if="latestDate"
                  @click="goToLatestDate"
                  class="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-zinc-800/80 hover:bg-teal-500/20 text-zinc-300 hover:text-teal-300 border border-white/5 hover:border-teal-500/30 transition-colors cursor-pointer"
                  title="Ir al día más reciente con grabaciones"
                >
                  Más reciente
                </button>
                <button
                  v-if="!isDesktopLg"
                  type="button"
                  @click="mobileCalendarOpen = false"
                  class="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  aria-label="Cerrar calendario"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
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
                <template v-if="loadingMonth">Cargando mes...</template>
                <template v-else>{{ monthActiveDaysCount }} {{ monthActiveDaysCount === 1 ? 'día con actividad' : 'días con actividad' }}</template>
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

            <!-- Indicador de Avance de Postproceso IA del Día -->
            <div
              v-if="dayPostprocesoStats.total > 0"
              class="mb-2.5 px-2.5 py-2 rounded-xl bg-zinc-950/60 border border-white/5 shrink-0"
              :title="`Completados: ${dayPostprocesoStats.completados} · Pendientes: ${dayPostprocesoStats.pendientes}${dayPostprocesoStats.errores > 0 ? ' · Errores: ' + dayPostprocesoStats.errores : ''}`"
            >
              <div class="flex items-center justify-between text-[10px] mb-1">
                <span class="font-semibold text-zinc-400 flex items-center gap-1">
                  <span
                    class="w-1.5 h-1.5 rounded-full"
                    :class="dayPostprocesoStats.porcentaje >= 100
                      ? 'bg-emerald-400'
                      : dayPostprocesoStats.enProceso > 0
                        ? 'bg-cyan-400 animate-ping'
                        : 'bg-indigo-400'"
                  ></span>
                  Postproceso IA
                </span>
                <span class="font-mono font-bold" :class="dayPostprocesoStats.porcentaje >= 100 ? 'text-emerald-400' : 'text-teal-300'">
                  {{ dayPostprocesoStats.completados }}/{{ dayPostprocesoStats.total }} ({{ dayPostprocesoStats.porcentaje }}%)
                </span>
              </div>
              <div class="w-full h-1.5 rounded-full bg-zinc-900 overflow-hidden">
                <div
                  class="h-full rounded-full transition-all duration-300"
                  :class="dayPostprocesoStats.porcentaje >= 100 ? 'bg-emerald-500' : 'bg-gradient-to-r from-indigo-500 to-teal-400'"
                  :style="{ width: Math.min(100, dayPostprocesoStats.porcentaje) + '%' }"
                ></div>
              </div>
            </div>

            <!-- Indicador de Continuidad / SLA DVR del Día (Fase 4) -->
            <div
              v-if="dayContinuity"
              class="mb-2.5 px-2.5 py-2 rounded-xl bg-zinc-950/60 border border-white/5 shrink-0"
            >
              <div class="flex items-center justify-between text-[10px]">
                <span class="font-semibold text-zinc-400 flex items-center gap-1">
                  <span
                    class="w-1.5 h-1.5 rounded-full"
                    :class="dayContinuity.globalSlaPercent >= 99.5 ? 'bg-emerald-400' : dayContinuity.globalSlaPercent >= 95 ? 'bg-amber-400' : 'bg-rose-400'"
                  ></span>
                  Continuidad DVR
                </span>
                <div class="flex items-center gap-1.5">
                  <span
                    class="font-mono font-bold"
                    :class="dayContinuity.globalSlaPercent >= 99.5 ? 'text-emerald-400' : dayContinuity.globalSlaPercent >= 95 ? 'text-amber-300' : 'text-rose-400'"
                  >
                    {{ dayContinuity.globalSlaPercent.toFixed(1) }}%
                  </span>
                  <button
                    v-if="dayContinuity.totalGaps > 0"
                    type="button"
                    @click="showDayGaps = !showDayGaps"
                    class="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 font-mono cursor-pointer hover:bg-amber-500/25"
                  >
                    {{ dayContinuity.totalGaps }} {{ dayContinuity.totalGaps === 1 ? 'hueco' : 'huecos' }}
                  </button>
                </div>
              </div>
              <div v-if="showDayGaps && dayContinuityGaps.length > 0" class="mt-2 pt-2 border-t border-white/5 space-y-1 max-h-24 overflow-y-auto custom-scrollbar">
                <div
                  v-for="(gap, idx) in dayContinuityGaps"
                  :key="idx"
                  class="flex items-center justify-between text-[10px] text-zinc-400 font-mono"
                >
                  <span class="truncate pr-1 text-zinc-300">{{ gap.cameraName }}</span>
                  <span class="shrink-0 text-amber-300">{{ gap.startLabel }}–{{ gap.endLabel }}</span>
                </div>
              </div>
            </div>

            <div class="flex-1 overflow-y-auto custom-scrollbar pr-1 space-y-1.5">
              <button
                v-for="src in selectedDaySummary.sources"
                :key="src.key"
                type="button"
                @click="selectSourceTrack(src)"
                class="w-full text-left px-3 py-2 rounded-xl border transition-colors flex items-center justify-between gap-2 cursor-pointer"
                :class="currentRecording && currentRecording._track?.key === src.key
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
      </Teleport>

      <!-- Panel Central: Reproductor y Multipista -->
      <div class="flex-1 flex flex-col min-w-0 bg-zinc-900/40 backdrop-blur-xl border border-white/5 rounded-2xl sm:rounded-3xl p-2 sm:p-4 lg:p-5 shadow-2xl relative lg:h-full">
        
        <!-- Reproductor Superior -->
        <div
          ref="playerSectionEl"
          class="aspect-video lg:aspect-auto lg:flex-1 bg-black rounded-xl sm:rounded-2xl overflow-hidden relative shadow-inner group flex items-center justify-center lg:min-h-[250px]"
        >
          <video 
            v-if="currentRecording && currentRecording.nombre_archivo" 
            ref="videoPlayer"
            :src="getVideoUrl(currentRecording)" 
            controls 
            autoplay
            playsinline
            class="w-full h-full object-contain"
          ></video>
          <div v-else class="text-zinc-600 flex flex-col items-center gap-3 p-4 text-center">
            <svg class="w-14 h-14 sm:w-16 sm:h-16 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            <p class="font-medium text-xs sm:text-sm">
              {{ loadingDay ? 'Cargando grabaciones del día...' : 'Selecciona un fragmento en cualquiera de las pistas' }}
            </p>
          </div>

          <!-- Metadatos Flotantes (Hover en escritorio >= lg) -->
          <div v-if="currentRecording" class="hidden lg:flex absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 justify-between items-start pointer-events-none">
            <div>
              <h4 class="text-white font-bold drop-shadow-md flex items-center gap-2">
                <span class="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
                {{ currentRecording._track?.label || resolveRecordingTrack(currentRecording).label }}
              </h4>
              <p class="text-teal-400 text-xs font-mono drop-shadow-md">{{ currentRecording._fullDateTime }}</p>
            </div>
            <div class="flex gap-2 pointer-events-auto">
              <a v-if="currentRecording.subido_drive" :href="currentRecording.url_drive" target="_blank" class="w-8 h-8 flex items-center justify-center bg-blue-500/80 hover:bg-blue-500 text-white rounded-lg backdrop-blur-sm transition-colors shadow-lg" title="Ver en Google Drive">
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M22.016 16.518L15.342 5.011H8.694l6.674 11.507h6.648zm-16.143-6.52L2.52 16.516a2.002 2.002 0 00.17 2.016A2.004 2.004 0 004.385 19.5h13.31l-3.352-5.787H5.873zm3.795-1.272L13.018 3.53a2.008 2.008 0 00-1.742-1.03H4.632a2.004 2.004 0 00-1.745 1.026L10.51 16.52l-.842-7.794z"/></svg>
              </a>
              <a :href="getVideoUrl(currentRecording)" :download="currentRecording.nombre_archivo" class="w-8 h-8 flex items-center justify-center bg-zinc-800/80 hover:bg-zinc-700 text-white rounded-lg backdrop-blur-sm transition-colors shadow-lg" title="Descargar">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
              </a>
              <button @click="deleteGrabacion(currentRecording)" class="w-8 h-8 flex items-center justify-center bg-rose-500/80 hover:bg-rose-500 text-white rounded-lg backdrop-blur-sm transition-colors shadow-lg cursor-pointer" title="Eliminar fragmento">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
              </button>
            </div>
          </div>
        </div>

        <!-- Banda de Metadatos y Acciones Directas (siempre visible en móvil/tablet < lg sin depender de hover) -->
        <div
          v-if="currentRecording"
          class="flex lg:hidden items-center justify-between gap-2 mt-2.5 px-1.5 py-2 rounded-xl bg-zinc-950/70 border border-white/5 shrink-0"
        >
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-1.5">
              <span class="w-2 h-2 rounded-full bg-rose-500 shrink-0"></span>
              <span class="text-xs sm:text-sm font-bold text-white truncate">
                {{ currentRecording._track?.label || resolveRecordingTrack(currentRecording).label }}
              </span>
            </div>
            <p class="text-[11px] font-mono text-teal-400 truncate mt-0.5">
              {{ currentRecording._fullDateTime }}
            </p>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <a
              v-if="currentRecording.subido_drive"
              :href="currentRecording.url_drive"
              target="_blank"
              class="w-10 h-10 flex items-center justify-center bg-blue-500/20 hover:bg-blue-500/35 text-blue-300 border border-blue-500/30 rounded-xl transition-colors"
              title="Ver en Google Drive"
              aria-label="Ver en Google Drive"
            >
              <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M22.016 16.518L15.342 5.011H8.694l6.674 11.507h6.648zm-16.143-6.52L2.52 16.516a2.002 2.002 0 00.17 2.016A2.004 2.004 0 004.385 19.5h13.31l-3.352-5.787H5.873zm3.795-1.272L13.018 3.53a2.008 2.008 0 00-1.742-1.03H4.632a2.004 2.004 0 00-1.745 1.026L10.51 16.52l-.842-7.794z"/></svg>
            </a>
            <a
              :href="getVideoUrl(currentRecording)"
              :download="currentRecording.nombre_archivo"
              class="w-10 h-10 flex items-center justify-center bg-zinc-800/90 hover:bg-zinc-700 text-zinc-200 border border-white/10 rounded-xl transition-colors"
              title="Descargar grabación"
              aria-label="Descargar grabación"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
            </a>
            <button
              type="button"
              @click="deleteGrabacion(currentRecording)"
              class="w-10 h-10 flex items-center justify-center bg-rose-500/15 hover:bg-rose-500 text-rose-300 hover:text-white border border-rose-500/30 rounded-xl transition-colors cursor-pointer"
              title="Eliminar fragmento"
              aria-label="Eliminar fragmento"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
            </button>
          </div>
        </div>

        <!-- Selector Horizontal de Cámaras del día (solo móvil/tablet < lg cuando hay >1 cámara) -->
        <div
          v-if="selectedDaySummary && selectedDaySummary.sources.length > 1"
          class="flex lg:hidden items-center gap-1.5 overflow-x-auto custom-scrollbar mt-2.5 pb-1 px-0.5 shrink-0"
        >
          <button
            v-for="src in selectedDaySummary.sources"
            :key="'mob-src-' + src.key"
            type="button"
            @click="selectSourceTrack(src)"
            class="shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors flex items-center gap-1.5 cursor-pointer"
            :class="activeTrackKey === src.key
              ? 'bg-teal-500/20 border-teal-400/50 text-teal-200'
              : 'bg-zinc-950/70 border-white/10 text-zinc-400 hover:text-zinc-200'"
          >
            <span class="truncate max-w-[140px]">{{ src.name }}</span>
            <span class="text-[10px] font-mono opacity-80">({{ src.count }})</span>
          </button>
        </div>

        <!-- Información Inferior del video + Filtros IA + Conmutador móvil -->
        <div class="mt-2.5 mb-2 shrink-0 flex flex-wrap items-center justify-between px-1 sm:px-2 gap-2.5">
          <div class="flex items-center gap-3 flex-wrap">
            <span v-if="currentRecording" class="text-xs sm:text-sm font-medium text-zinc-300">
              Tamaño: <span class="text-white font-mono">{{ formatBytes(currentRecording.tamanio_bytes) }}</span>
            </span>
            <span v-if="currentRecording && currentRecording.duracion_segundos" class="text-xs sm:text-sm font-medium text-zinc-300">
              Duración: <span class="text-white font-mono">{{ formatTime(currentRecording.duracion_segundos) }}</span>
            </span>
            <span
              v-if="currentRecording?.postproceso?.estado === 'completado'"
              class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
              :title="currentRecording.postproceso.modelo_version || 'Procesado por Qwen2.5-VL-3B-Instruct'"
            >
              Qwen IA ✓
            </span>
            <span
              v-else-if="currentRecording?.postproceso?.estado === 'procesando'"
              class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 animate-pulse"
            >
              Analizando en Colab...
            </span>
            <span v-if="!currentRecording && selectedDate" class="text-xs sm:text-sm text-zinc-500">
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

          <!-- Conmutador móvil (Timeline | Lista por hora) + Controles de zoom -->
          <div class="flex items-center justify-between gap-2 w-full sm:w-auto">
            <!-- Conmutador solo visible en < lg -->
            <div class="flex lg:hidden gap-1 p-1 bg-zinc-950/80 border border-white/10 rounded-xl shrink-0">
              <button
                type="button"
                @click="mobileClipsMode = 'timeline'"
                class="px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer"
                :class="mobileClipsMode === 'timeline' ? 'bg-teal-500 text-zinc-950' : 'text-zinc-400 hover:text-white'"
              >
                Timeline
              </button>
              <button
                type="button"
                @click="mobileClipsMode = 'list'"
                class="px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer"
                :class="mobileClipsMode === 'list' ? 'bg-teal-500 text-zinc-950' : 'text-zinc-400 hover:text-white'"
              >
                Lista por hora
              </button>
            </div>

            <!-- Zoom del timeline (oculto en móvil cuando está activa la Lista por hora) -->
            <div
              v-show="isDesktopLg || mobileClipsMode === 'timeline'"
              class="flex items-center gap-1.5 sm:gap-2.5 ml-auto"
            >
              <button
                type="button"
                @click="zoomLevel = Math.max(1, zoomLevel - 1)"
                :disabled="zoomLevel <= 1"
                class="w-7 h-7 rounded-lg bg-zinc-950/80 hover:bg-zinc-800 border border-white/10 text-zinc-300 flex items-center justify-center text-xs font-bold disabled:opacity-35 cursor-pointer"
                title="Alejar línea de tiempo"
                aria-label="Alejar línea de tiempo"
              >−</button>
              <input 
                type="range" 
                min="1" 
                max="24" 
                step="1" 
                v-model.number="zoomLevel"
                class="w-20 sm:w-28 accent-teal-500 cursor-pointer"
                title="Ajustar zoom de la línea de tiempo"
                aria-label="Zoom de la línea de tiempo"
              >
              <button
                type="button"
                @click="zoomLevel = Math.min(24, zoomLevel + 1)"
                :disabled="zoomLevel >= 24"
                class="w-7 h-7 rounded-lg bg-zinc-950/80 hover:bg-zinc-800 border border-white/10 text-zinc-300 flex items-center justify-center text-xs font-bold disabled:opacity-35 cursor-pointer"
                title="Acercar línea de tiempo"
                aria-label="Acercar línea de tiempo"
              >+</button>
              <span class="text-xs text-zinc-400 font-mono font-bold w-7 text-right">{{ zoomLevel }}x</span>
            </div>
          </div>
        </div>

        <!-- Resumen Semántico del Clip (Qwen2.5-VL-3B) -->
        <div
          v-if="currentRecording?.postproceso?.resumen_clip"
          class="mb-2 mx-2 px-3 py-1.5 rounded-xl bg-indigo-500/10 border border-indigo-400/25 text-xs text-zinc-200 flex items-start gap-2 shrink-0"
        >
          <span class="text-[10px] font-bold uppercase tracking-wider text-indigo-300 shrink-0 mt-0.5">Resumen IA:</span>
          <span class="leading-snug">{{ currentRecording.postproceso.resumen_clip }}</span>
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
                loading="lazy"
                decoding="async"
                width="36"
                height="24"
                class="w-9 h-6 rounded object-cover border border-white/10 bg-black"
              />
              <div class="text-left leading-tight">
                <div class="flex items-center gap-1">
                  <span class="w-1.5 h-1.5 rounded-full" :class="getCategoryDotClass(det.categoria)"></span>
                  <span class="text-[11px] font-bold text-zinc-100">{{ translateLabel(det.clase) }}</span>
                  <span class="text-[10px] font-mono text-zinc-400">{{ Math.round(det.confianza * 100) }}%</span>
                </div>
                <div class="text-[10px] font-mono text-teal-400">{{ det._offsetLabel }} · {{ det._timeLabel }}</div>
              </div>
            </button>
          </div>
        </div>

        <!-- Lista de Clips por Hora (modo opcional en móvil < lg) -->
        <div
          v-if="!isDesktopLg && mobileClipsMode === 'list'"
          class="relative shrink-0 border border-white/5 bg-zinc-950/90 rounded-xl p-2.5 space-y-3"
        >
          <div v-if="loadingDay" class="py-8 flex items-center justify-center gap-2 text-xs text-zinc-300 font-medium">
            <svg class="animate-spin h-4 w-4 text-teal-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg>
            Cargando clips del día...
          </div>

          <div v-else-if="activeTrackClipsByHour.length === 0" class="py-8 text-center text-xs text-zinc-500">
            No hay clips registrados para esta cámara en la fecha seleccionada.
          </div>

          <template v-else>
            <div v-for="group in activeTrackClipsByHour" :key="group.hourKey" class="space-y-1.5">
              <div class="flex items-center justify-between px-1">
                <span class="text-[11px] font-mono font-bold text-teal-300">{{ group.hourRangeLabel }}</span>
                <span class="text-[10px] font-mono text-zinc-500">{{ group.clips.length }} {{ group.clips.length === 1 ? 'clip' : 'clips' }}</span>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                <button
                  v-for="clip in group.clips"
                  :key="'list-clip-' + clip.id"
                  type="button"
                  @click="selectClipFromMobileList(clip)"
                  class="w-full min-h-[48px] px-3 py-2 rounded-xl border text-left transition-all flex items-center justify-between gap-2 cursor-pointer"
                  :class="currentRecording?.id === clip.id
                    ? 'bg-teal-500/20 border-teal-400/70 text-white shadow-[0_0_12px_rgba(20,184,166,0.2)]'
                    : 'bg-zinc-900/70 border-white/5 hover:border-white/15 text-zinc-200'"
                >
                  <div class="min-w-0">
                    <div class="flex items-center gap-1.5">
                      <span
                        class="w-2 h-2 rounded-full shrink-0"
                        :class="currentRecording?.id === clip.id ? 'bg-teal-400 animate-pulse' : 'bg-rose-500/80'"
                      ></span>
                      <span class="text-xs font-mono font-bold">{{ clip._timeLabel }}</span>
                      <span class="text-[10px] font-mono text-zinc-400">· {{ formatTime(clip.duracion_segundos) }}</span>
                    </div>
                    <div class="text-[10px] font-mono text-zinc-500 mt-0.5">
                      {{ formatBytes(clip.tamanio_bytes) }}
                    </div>
                  </div>
                  <div class="flex items-center gap-1 shrink-0">
                    <span
                      v-if="clip.postproceso?.estado === 'completado'"
                      class="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[9px] font-bold"
                    >
                      IA ✓
                    </span>
                    <span
                      v-if="(clipDetectionCountsMap.get(Number(clip.id)) || 0) > 0"
                      class="px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-200 border border-cyan-400/30 text-[10px] font-mono font-bold"
                    >
                      {{ clipDetectionCountsMap.get(Number(clip.id)) }} det
                    </span>
                  </div>
                </button>
              </div>
            </div>
          </template>
        </div>

        <!-- Timeline Multipista -->
        <div
          v-show="isDesktopLg || mobileClipsMode === 'timeline'"
          ref="timelineContainer"
          class="relative shrink-0 border border-white/5 bg-zinc-950 rounded-xl overflow-x-auto custom-scrollbar"
        >
          <div
            v-if="loadingDay"
            class="absolute inset-0 z-40 bg-zinc-950/70 backdrop-blur-[1px] flex items-center justify-center gap-2 text-xs text-zinc-300 font-medium"
          >
            <svg class="animate-spin h-4 w-4 text-teal-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg>
            Cargando línea de tiempo...
          </div>

          <div class="flex flex-col relative pb-6 pt-2" :style="{ minWidth: `max(600px, ${zoomLevel * 100}%)` }">
            
            <!-- Marcas de Horas y Minutos (Background Grid) -->
            <div class="absolute inset-y-0 left-[100px] sm:left-[120px] right-2 pointer-events-none z-0 flex justify-between">
              <!-- Dividimos 24 horas en intervalos de 5 minutos: 24 * 12 = 288 intervalos (+1 para cerrar) = 289 lineas -->
              <div v-for="tick in timelineGridTicks" :key="tick.idx" class="h-full w-[1px] relative" :class="tick.lineClass">
                
                <!-- Hora en punto (00, 01, 02...) siempre visible -->
                <span v-if="tick.isHour" class="absolute bottom-0 -translate-x-1/2 text-[11px] font-bold font-mono text-zinc-300 drop-shadow-md bg-zinc-950/80 px-1 rounded z-10">
                  {{ tick.label }}
                </span>
                
                <!-- Minutos (15, 30, 45) visibles con zoom intermedio -->
                <span v-else-if="tick.isQuarter && zoomLevel >= 2" class="absolute bottom-5 -translate-x-1/2 text-[9px] font-mono text-zinc-500 bg-zinc-950/60 px-1 rounded">
                  {{ tick.label }}
                </span>

                <!-- Minutos detallados (05, 10, 20...) visibles con alto zoom -->
                <span v-else-if="!tick.isQuarter && zoomLevel >= 8" class="absolute bottom-8 -translate-x-1/2 text-[8px] font-mono text-zinc-600/70 bg-zinc-950/40 px-[2px] rounded">
                  {{ tick.label }}
                </span>
              </div>
            </div>

            <!-- Pistas (Tracks) por Cámara (agrupadas por trackKey único para evitar sobreposiciones) -->
            <div v-if="selectedDate && dayTrackList.length > 0" class="relative z-10 flex flex-col gap-1 px-2">
              <div 
                v-for="track in dayTrackList" 
                :key="'track-' + track.key"
                class="flex h-14 items-center w-full"
              >
                <!-- Etiqueta de la Cámara (sticky a la izquierda en scroll horizontal) -->
                <div
                  class="sticky left-0 z-30 w-[92px] sm:w-[110px] shrink-0 pr-2 bg-zinc-950/95 backdrop-blur-sm border-r border-white/10 flex flex-col justify-center leading-tight h-full pt-3"
                  :title="track.label"
                >
                  <span class="truncate text-xs font-bold" :class="track.deleted ? 'text-amber-300/80' : 'text-zinc-300'">
                    {{ track.baseName }}
                  </span>
                  <span v-if="track.deleted" class="text-[9px] font-semibold uppercase tracking-wide text-amber-400/70">
                    Eliminada
                  </span>
                </div>
                
                <!-- Pista de 24 horas en 2 carriles independientes: puntos IA arriba, video 100% despejado abajo -->
                <div class="flex-1 relative h-full mx-2 group">
                  <!-- Carril Superior: Puntos de Detecciones IA (hitbox táctil 20x20px con punto limpio) -->
                  <div class="absolute top-0 inset-x-0 h-5 z-30 pointer-events-none">
                    <button
                      v-for="marker in (trackMarkerClustersMap[track.key] || [])"
                      :key="marker.key"
                      type="button"
                      @click.stop="selectDetectionFromTimeline(marker.primaryDet, track.recordings)"
                      class="pointer-events-auto absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 flex items-center justify-center cursor-pointer group/dot hover:z-40"
                      :style="{ left: marker.leftPercent + '%' }"
                      :title="marker.tooltip"
                    >
                      <span
                        class="block rounded-full transition-transform duration-150 group-hover/dot:scale-150 shadow"
                        :class="getClusterMarkerClass(marker)"
                      ></span>
                    </button>
                  </div>

                  <!-- Carril Inferior: Fondo de la pista de video -->
                  <div class="absolute top-5 bottom-1.5 inset-x-0 bg-white/[0.02] rounded border border-white/5 transition-colors group-hover:bg-white/[0.04]"></div>
                  
                  <!-- Bloques de Grabación (100% despejados y clickeables, posiciones precalculadas) -->
                  <div 
                    v-for="g in track.recordings" 
                    :key="g.id"
                    @click="currentRecording = g"
                    class="absolute top-[22px] bottom-2 rounded-sm cursor-pointer transition-colors duration-150 border shadow-sm min-w-[6px]"
                    :class="currentRecording?.id === g.id ? 'bg-teal-500 border-teal-300 z-20 shadow-[0_0_12px_rgba(20,184,166,0.8)] scale-y-110' : 'bg-rose-500/80 border-rose-400/50 hover:bg-rose-400 z-10 hover:z-20 hover:scale-y-105'"
                    :style="{ left: g._leftPercent + '%', width: g._widthPercent + '%' }"
                    :title="g._title"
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
import { ref, shallowRef, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { http } from '../api/http'
import { useAuthStore } from '../stores/auth.store'
import GeminiChatDrawer from '../components/GeminiChatDrawer.vue'

const DAY_DETECTIONS_LIMIT = 1000
const SECONDS_IN_DAY = 24 * 60 * 60

// Formateadores compartidos (evita instanciar Intl en cada iteración de render)
const timeFormatter = new Intl.DateTimeFormat(undefined, {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})
const dateTimeFormatter = new Intl.DateTimeFormat(undefined, {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})
const monthFormatter = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' })

// Grilla de 24h precalculada una sola vez (289 marcas cada 5 minutos)
const timelineGridTicks = Array.from({ length: 289 }, (_, idx) => {
  const isHour = idx % 12 === 0
  const isQuarter = idx % 3 === 0
  const hh = String(Math.floor(idx / 12)).padStart(2, '0')
  const mm = String((idx % 12) * 5).padStart(2, '0')
  return {
    idx,
    isHour,
    isQuarter,
    label: `${hh}:${mm}`,
    lineClass: isHour ? 'bg-zinc-600/80' : (isQuarter ? 'bg-zinc-700/50' : 'bg-zinc-800/30'),
  }
})

const route = useRoute()
const authStore = useAuthStore()
const backendBaseUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000'
const chatOpen = ref(false)
const openDetectionImage = (id) => {
  window.open(`${backendBaseUrl}/api/detecciones/imagen/${id}?token=${authStore.token}`, '_blank')
}

const loading = ref(true)
const loadingMonth = ref(false)
const loadingDay = ref(false)
const error = ref('')

// Calendario liviano por mes: { 'YYYY-MM': { 'YYYY-MM-DD': { clipsCount, sourcesCount } } }
const monthSummaries = shallowRef({})
const latestDate = ref(null)

// Cachés en memoria no reactivas por día (evitan re-descargar al navegar entre fechas)
const dayRecordingsCache = new Map() // dateStr -> EnrichedRecording[]
const dayDetectionsCache = new Map() // dateStr -> { items: EnrichedDetection[], truncated: boolean }

// Estado reactivo superficial del día activo
const dayTracks = shallowRef({}) // { [trackKey]: { key, baseName, label, deleted, transmisionId, recordings } }
const selectedDate = ref(null)
const currentRecording = shallowRef(null)
const videoPlayer = ref(null)
const playerSectionEl = ref(null)
const isDesktopLg = ref(typeof window !== 'undefined' ? window.innerWidth >= 1024 : true)
const mobileCalendarOpen = ref(false)
const mobileClipsMode = ref('timeline') // 'timeline' | 'list'
const zoomLevel = ref(typeof window !== 'undefined' && window.innerWidth < 768 ? 4 : 1)
const timelineContainer = ref(null)

const handleViewportResize = () => {
  if (typeof window === 'undefined') return
  const nextLg = window.innerWidth >= 1024
  isDesktopLg.value = nextLg
  if (nextLg) {
    mobileCalendarOpen.value = false
  }
}

const handleGrabacionesKeydown = (e) => {
  if (e.key === 'Escape' && mobileCalendarOpen.value) {
    mobileCalendarOpen.value = false
  }
}

const selectSourceTrack = (src) => {
  if (!src?.firstClip) return
  currentRecording.value = src.firstClip
  if (!isDesktopLg.value) {
    mobileCalendarOpen.value = false
  }
}

const selectClipFromMobileList = (clip) => {
  currentRecording.value = clip
  nextTick(() => {
    playerSectionEl.value?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' })
  })
}

// Estado de detecciones IA (YOLO)
const dayDetections = shallowRef([])
const dayDetectionsTruncated = ref(false)
const dayContinuity = ref(null)
const showDayGaps = ref(false)
const dayContinuityCache = new Map()

const dayContinuityGaps = computed(() => {
  if (!dayContinuity.value?.cameras) return []
  const list = []
  for (const cam of dayContinuity.value.cameras) {
    for (const g of cam.gaps || []) {
      list.push({ ...g, cameraName: cam.nombre })
    }
  }
  return list
})

const fetchDayContinuity = async (dateStr) => {
  showDayGaps.value = false
  if (!dateStr) {
    dayContinuity.value = null
    return
  }
  if (dayContinuityCache.has(dateStr)) {
    dayContinuity.value = dayContinuityCache.get(dateStr)
    return
  }
  try {
    const res = await http.get('/dvr-health/continuity', { params: { fecha: dateStr } })
    dayContinuity.value = res.data || null
    if (res.data) {
      dayContinuityCache.set(dateStr, res.data)
    }
  } catch {
    dayContinuity.value = null
  }
}
const clipDetections = shallowRef([])
const selectedCategory = ref('all')
const activeDetectionId = ref(null)
const pendingSeekSeconds = ref(null)

// Control de concurrencia para evitar condiciones de carrera al cambiar rápido de día/clip
let activeDayRequestSeq = 0
let activeDetDayRequestSeq = 0
let activeClipDetRequestSeq = 0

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
  const isActive = activeDetectionId.value !== null && marker.detIds.has(activeDetectionId.value)
  const classes = [
    getCategoryMarkerColor(marker.primaryDet.categoria),
    marker.count > 1 ? 'w-2.5 h-2.5' : 'w-2 h-2',
  ]
  if (isActive) {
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

const formatLocalDateKey = (d) => {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const formatOffsetClock = (sec) => {
  const s = Math.max(0, Number(sec) || 0)
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`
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

/**
 * Resuelve la pista única de una grabación evitando mezclar cámaras eliminadas o nombres repetidos.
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

/**
 * Precalcula timestamps, posiciones porcentuales y etiquetas una sola vez por grabación.
 */
const enrichRecordings = (rawList) => {
  if (!Array.isArray(rawList) || rawList.length === 0) return []
  const enriched = rawList.map((g) => {
    const d = new Date(g.creado_en)
    const ts = d.getTime()
    const secondsFromMidnight = d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds()
    const leftPercent = (secondsFromMidnight / SECONDS_IN_DAY) * 100
    const dur = g.duracion_segundos && g.duracion_segundos > 0 ? g.duracion_segundos : 60
    const rawWidth = (dur / SECONDS_IN_DAY) * 100
    const widthPercent = Math.min(rawWidth, Math.max(0.01, 100 - leftPercent))
    const trackInfo = resolveRecordingTrack(g)
    const timeLabel = timeFormatter.format(d)
    const postTag = g.postproceso?.estado === 'completado'
      ? ' · Qwen IA ✓'
      : g.postproceso?.estado === 'procesando'
        ? ' · Analizando IA'
        : ''

    return {
      ...g,
      _ts: ts,
      _leftPercent: leftPercent,
      _widthPercent: widthPercent,
      _timeLabel: timeLabel,
      _fullDateTime: dateTimeFormatter.format(d),
      _track: trackInfo,
      _title: `${trackInfo.label} · ${timeLabel} (${formatTime(g.duracion_segundos)})${postTag}`,
    }
  })

  // Orden cronológico ascendente usando timestamp numérico (sin crear Date en .sort)
  enriched.sort((a, b) => a._ts - b._ts)
  return enriched
}

const buildDayTracksMap = (enrichedList) => {
  const tracks = {}
  for (const g of enrichedList) {
    const trackInfo = g._track
    if (!tracks[trackInfo.key]) {
      tracks[trackInfo.key] = {
        ...trackInfo,
        recordings: [],
      }
    }
    tracks[trackInfo.key].recordings.push(g)
  }
  return tracks
}

const enrichDetections = (rawList) => {
  if (!Array.isArray(rawList) || rawList.length === 0) return []
  return rawList.map((det) => {
    const d = new Date(det.detectado_en)
    const ts = d.getTime()
    const secondsFromMidnight = d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds()
    return {
      ...det,
      _ts: ts,
      _leftPercent: (secondsFromMidnight / SECONDS_IN_DAY) * 100,
      _timeLabel: timeFormatter.format(d),
      _offsetLabel: formatOffsetClock(det.segundo_offset),
    }
  })
}

const dayTrackList = computed(() => Object.values(dayTracks.value))

const activeTrackKey = computed(() => {
  if (currentRecording.value?._track?.key) return currentRecording.value._track.key
  return dayTrackList.value[0]?.key || null
})

const clipDetectionCountsMap = computed(() => {
  const counts = new Map()
  const catFilter = selectedCategory.value
  for (const d of dayDetections.value) {
    if (catFilter !== 'all' && d.categoria !== catFilter) continue
    if (d.grabacion_id != null) {
      const gid = Number(d.grabacion_id)
      counts.set(gid, (counts.get(gid) || 0) + 1)
    }
  }
  return counts
})

const activeTrackClipsByHour = computed(() => {
  const key = activeTrackKey.value
  if (!key) return []
  const track = dayTracks.value[key]
  if (!track || !Array.isArray(track.recordings) || track.recordings.length === 0) return []

  const groups = new Map()
  for (const clip of track.recordings) {
    const d = new Date(clip._ts)
    const hh = String(d.getHours()).padStart(2, '0')
    if (!groups.has(hh)) {
      groups.set(hh, [])
    }
    groups.get(hh).push(clip)
  }

  return [...groups.entries()]
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([hourKey, clips]) => ({
      hourKey,
      hourRangeLabel: `${hourKey}:00 – ${hourKey}:59`,
      clips,
    }))
})

const hasAnyRecordings = computed(() => {
  return Boolean(latestDate.value) || dayTrackList.value.length > 0
})

/**
 * Memoiza los clusters de marcadores IA de todas las pistas del día actual.
 * Solo recalcula cuando cambian dayTracks, dayDetections, selectedCategory o zoomLevel.
 */
const trackMarkerClustersMap = computed(() => {
  const tracks = dayTrackList.value
  const allDets = dayDetections.value
  const result = {}
  if (tracks.length === 0 || allDets.length === 0) return result

  const catFilter = selectedCategory.value
  const threshold = 0.65 / Math.max(1, Number(zoomLevel.value) || 1)

  // Agrupar detecciones por transmisionId y por nombre en un solo recorrido O(D)
  const byTransmisionId = new Map()
  const byCamName = new Map()
  for (const d of allDets) {
    if (catFilter !== 'all' && d.categoria !== catFilter) continue
    if (d.transmision_id != null) {
      const tid = Number(d.transmision_id)
      let arr = byTransmisionId.get(tid)
      if (!arr) {
        arr = []
        byTransmisionId.set(tid, arr)
      }
      arr.push(d)
    } else {
      const cname = d.transmision_nombre || 'Transmisión Web'
      let arr = byCamName.get(cname)
      if (!arr) {
        arr = []
        byCamName.set(cname, arr)
      }
      arr.push(d)
    }
  }

  for (const track of tracks) {
    const dets = track.transmisionId != null
      ? (byTransmisionId.get(Number(track.transmisionId)) || [])
      : (byCamName.get(track.baseName) || [])

    if (dets.length === 0) {
      result[track.key] = []
      continue
    }

    const sorted = [...dets].sort((a, b) => a._leftPercent - b._leftPercent)
    const rawClusters = []

    for (const det of sorted) {
      const pos = det._leftPercent
      const last = rawClusters[rawClusters.length - 1]
      if (last && pos - last.startPos <= threshold) {
        last.items.push(det)
        last.endPos = pos
      } else {
        rawClusters.push({
          startPos: pos,
          endPos: pos,
          items: [det],
        })
      }
    }

    result[track.key] = rawClusters.map((c) => {
      const items = c.items
      const count = items.length
      let hasHighRisk = false
      let allFalseAlarms = true
      const detIds = new Set()

      let primaryDet = items[0]
      let bestRank = -1
      for (const d of items) {
        detIds.add(d.id)
        if (d.gemini_riesgo === 'alto' || d.gemini_riesgo === 'critico') hasHighRisk = true
        if (d.gemini_falsa_alarma !== true) allFalseAlarms = false
        const rank = (d.gemini_falsa_alarma === true ? 0 : 10) + (RISK_PRIORITY[d.gemini_riesgo] || 0)
        if (rank > bestRank) {
          bestRank = rank
          primaryDet = d
        }
      }

      let tooltip = ''
      if (count === 1) {
        const d = primaryDet
        const riskStr = d.gemini_riesgo ? ` · Riesgo ${d.gemini_riesgo}` : ''
        const summaryStr = d.gemini_resumen ? ` — ${d.gemini_resumen}` : ''
        tooltip = `${translateLabel(d.clase)} (${Math.round(d.confianza * 100)}%) · ${d._timeLabel}${riskStr}${summaryStr}`
      } else {
        const firstTime = items[0]._timeLabel
        const lastTime = items[items.length - 1]._timeLabel
        const riskNote = hasHighRisk ? ' · ⚠ Alerta de riesgo' : ''
        tooltip = `${count} detecciones (${firstTime} – ${lastTime})${riskNote} · Clic para saltar`
      }

      return {
        key: `cluster-${items[0].id}-${count}`,
        leftPercent: (c.startPos + c.endPos) / 2,
        count,
        primaryDet,
        detIds,
        hasHighRisk,
        allFalseAlarms,
        tooltip,
      }
    })
  }

  return result
})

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

const getSnapshotUrl = (det) => {
  if (!det || !det.id) return ''
  return `${backendBaseUrl}/api/detecciones/imagen/${det.id}?thumb=1&token=${authStore.token}`
}

const getVideoUrl = (g) => {
  if (!g || !g.id) return ''
  return `${backendBaseUrl}/api/grabaciones/stream/${g.id}?token=${authStore.token}`
}

/**
 * Deriva localmente las detecciones del clip desde dayDetections (evita petición redundante GET /detecciones/grabacion/:id).
 */
const deriveClipDetectionsFromDay = (rec) => {
  if (!rec) return []
  const all = dayDetections.value
  if (all.length === 0) return []

  const byGrab = all.filter((d) => d.grabacion_id !== null && Number(d.grabacion_id) === Number(rec.id))
  if (byGrab.length > 0) return byGrab

  // Respaldo por ventana temporal si alguna detección no estaba vinculada por grabacion_id
  const recTid = rec.transmision_id != null ? Number(rec.transmision_id) : rec._track?.transmisionId
  if (recTid == null) return []
  const start = rec._ts
  const dur = Math.max(1, Number(rec.duracion_segundos) || 900)
  const end = start + (dur + 2) * 1000

  return all
    .filter((d) => d.transmision_id != null && Number(d.transmision_id) === recTid && d._ts >= start && d._ts <= end)
    .map((d) => {
      if (d.segundo_offset !== null && d.segundo_offset !== undefined) return d
      const offset = Math.max(0, Math.floor((d._ts - start) / 1000))
      return { ...d, segundo_offset: offset, _offsetLabel: formatOffsetClock(offset) }
    })
}

const updateClipDetections = async (rec) => {
  const reqSeq = ++activeClipDetRequestSeq
  if (!rec?.id) {
    clipDetections.value = []
    return
  }

  // Si dayDetections del día ya está completo (< límite), derivar en memoria sin petición extra
  if (!dayDetectionsTruncated.value) {
    clipDetections.value = deriveClipDetectionsFromDay(rec)
    return
  }

  try {
    const res = await http.get(`/detecciones/grabacion/${rec.id}`)
    if (reqSeq !== activeClipDetRequestSeq) return
    clipDetections.value = enrichDetections(Array.isArray(res.data) ? res.data : [])
  } catch {
    if (reqSeq !== activeClipDetRequestSeq) return
    clipDetections.value = []
  }
}

const fetchDayDetections = async (dateStr) => {
  const reqSeq = ++activeDetDayRequestSeq
  if (!dateStr) {
    dayDetections.value = []
    dayDetectionsTruncated.value = false
    clipDetections.value = []
    return
  }

  const cached = dayDetectionsCache.get(dateStr)
  if (cached) {
    dayDetections.value = cached.items
    dayDetectionsTruncated.value = cached.truncated
    if (currentRecording.value) {
      updateClipDetections(currentRecording.value)
    }
    return
  }

  try {
    const res = await http.get('/detecciones', {
      params: { fecha: dateStr, fields: 'timeline', limit: DAY_DETECTIONS_LIMIT },
    })
    if (reqSeq !== activeDetDayRequestSeq) return
    const items = enrichDetections(Array.isArray(res.data) ? res.data : [])
    const truncated = items.length >= DAY_DETECTIONS_LIMIT
    dayDetectionsCache.set(dateStr, { items, truncated })
    dayDetections.value = items
    dayDetectionsTruncated.value = truncated
    if (currentRecording.value) {
      updateClipDetections(currentRecording.value)
    }
  } catch {
    if (reqSeq !== activeDetDayRequestSeq) return
    dayDetections.value = []
    dayDetectionsTruncated.value = false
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
  let targetRec = det.grabacion_id ? trackRecordings.find((r) => Number(r.id) === Number(det.grabacion_id)) : null
  if (!targetRec) {
    const detTs = det._ts ?? new Date(det.detectado_en).getTime()
    targetRec = trackRecordings.find((r) => {
      const start = r._ts
      const end = start + ((r.duracion_segundos || 900) + 2) * 1000
      return detTs >= start && detTs <= end
    })
  }
  if (!targetRec) return

  const offset = det.segundo_offset != null
    ? Math.max(0, Number(det.segundo_offset))
    : Math.max(0, Math.floor(((det._ts ?? new Date(det.detectado_en).getTime()) - targetRec._ts) / 1000))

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

const currentMonthKey = computed(() => {
  return `${calendarYear.value}-${String(calendarMonth.value + 1).padStart(2, '0')}`
})

const currentMonthLabel = computed(() => {
  return monthFormatter.format(new Date(calendarYear.value, calendarMonth.value, 1))
})

const leadingEmptyDays = computed(() => {
  const firstDay = new Date(calendarYear.value, calendarMonth.value, 1).getDay()
  return (firstDay + 6) % 7 // Lunes = 0 ... Domingo = 6
})

const todayDateStr = formatLocalDateKey(now)

const calendarDays = computed(() => {
  const year = calendarYear.value
  const month = calendarMonth.value
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const monthMap = monthSummaries.value[currentMonthKey.value] || {}

  const days = []
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    const summary = monthMap[dateStr]
    const sourcesCount = summary ? summary.sourcesCount : 0
    const clipsCount = summary ? summary.clipsCount : 0

    days.push({
      dayNumber: d,
      dateStr,
      hasRecordings: clipsCount > 0,
      sourcesCount,
      clipsCount,
      isToday: dateStr === todayDateStr,
    })
  }
  return days
})

const monthActiveDaysCount = computed(() => {
  return calendarDays.value.filter((d) => d.hasRecordings).length
})

const monthActiveDateStrings = computed(() => {
  return calendarDays.value.filter((d) => d.hasRecordings).map((d) => d.dateStr)
})

const prevActiveDate = computed(() => {
  if (!selectedDate.value) return null
  const list = monthActiveDateStrings.value
  const idx = list.indexOf(selectedDate.value)
  if (idx > 0) return list[idx - 1]
  // Si la fecha seleccionada no está en el mes actual del calendario, buscar el día anterior más cercano
  for (let i = list.length - 1; i >= 0; i--) {
    if (list[i] < selectedDate.value) return list[i]
  }
  return null
})

const nextActiveDate = computed(() => {
  if (!selectedDate.value) return null
  const list = monthActiveDateStrings.value
  const idx = list.indexOf(selectedDate.value)
  if (idx >= 0 && idx < list.length - 1) return list[idx + 1]
  for (let i = 0; i < list.length; i++) {
    if (list[i] > selectedDate.value) return list[i]
  }
  return null
})

const selectedDaySummary = computed(() => {
  if (!selectedDate.value || dayTrackList.value.length === 0) return null
  let totalClips = 0
  const sources = dayTrackList.value.map((track) => {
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

const dayPostprocesoStats = computed(() => {
  let total = 0
  let completados = 0
  let enProceso = 0
  let errores = 0
  for (const track of dayTrackList.value) {
    for (const rec of track.recordings) {
      total++
      const st = rec.postproceso?.estado
      if (st === 'completado') completados++
      else if (st === 'procesando') enProceso++
      else if (st === 'error') errores++
    }
  }
  const pendientes = Math.max(0, total - completados - enProceso - errores)
  const porcentaje = total > 0 ? Math.round((completados / total) * 100) : 0
  return { total, completados, enProceso, errores, pendientes, porcentaje }
})

const storeMonthSummary = (monthKey, daysArr) => {
  if (!monthKey) return
  const dayMap = {}
  for (const item of daysArr || []) {
    if (item?.fecha) {
      dayMap[item.fecha] = {
        clipsCount: Number(item.clipsCount) || 0,
        sourcesCount: Number(item.sourcesCount) || 0,
      }
    }
  }
  monthSummaries.value = {
    ...monthSummaries.value,
    [monthKey]: dayMap,
  }
}

const fetchMonthSummary = async (monthKey = '', { includeLatest = false, force = false } = {}) => {
  if (!force && !includeLatest && monthKey && monthSummaries.value[monthKey]) {
    return {
      latestDate: latestDate.value,
      month: monthKey,
      days: monthSummaries.value[monthKey],
    }
  }

  loadingMonth.value = true
  try {
    const params = {}
    if (monthKey) params.mes = monthKey
    if (includeLatest) params.includeLatest = 1

    const res = await http.get('/grabaciones/calendario', { params })
    const data = res.data || {}

    if (data.latestDate !== undefined) {
      latestDate.value = data.latestDate
    }
    const resolvedMonth = data.month || monthKey
    if (resolvedMonth) {
      storeMonthSummary(resolvedMonth, data.days)
    }

    if (includeLatest && data.latestDate && Array.isArray(data.recordings)) {
      dayRecordingsCache.set(data.latestDate, enrichRecordings(data.recordings))
    }

    return data
  } finally {
    loadingMonth.value = false
  }
}

const fetchDayRecordings = async (dateStr, force = false) => {
  if (!dateStr) return []
  if (!force && dayRecordingsCache.has(dateStr)) {
    return dayRecordingsCache.get(dateStr)
  }
  const res = await http.get('/grabaciones', { params: { fecha: dateStr } })
  const enriched = enrichRecordings(Array.isArray(res.data) ? res.data : [])
  dayRecordingsCache.set(dateStr, enriched)
  return enriched
}

const syncCalendarToDate = (dateStr) => {
  if (!dateStr) return
  const [year, month] = dateStr.split('-').map(Number)
  calendarYear.value = year
  calendarMonth.value = month - 1
}

const selectDate = async (dateStr, syncCalendar = false, preferredRecordingId = null) => {
  const reqSeq = ++activeDayRequestSeq
  selectedDate.value = dateStr
  activeDetectionId.value = null
  if (!isDesktopLg.value) {
    mobileCalendarOpen.value = false
  }

  if (syncCalendar && dateStr) {
    syncCalendarToDate(dateStr)
    const monthKey = dateStr.slice(0, 7)
    if (!monthSummaries.value[monthKey]) {
      fetchMonthSummary(monthKey).catch(() => {})
    }
  }

  if (!dateStr) {
    dayTracks.value = {}
    currentRecording.value = null
    return
  }

  // Cargar detecciones y auditoría de continuidad del día en paralelo con las grabaciones
  fetchDayDetections(dateStr)
  fetchDayContinuity(dateStr)

  const hasCached = dayRecordingsCache.has(dateStr)
  if (!hasCached) {
    loadingDay.value = true
  }

  try {
    const recordings = await fetchDayRecordings(dateStr)
    if (reqSeq !== activeDayRequestSeq) return

    const tracksMap = buildDayTracksMap(recordings)
    dayTracks.value = tracksMap

    let nextRec = null
    if (preferredRecordingId) {
      nextRec = recordings.find((r) => Number(r.id) === Number(preferredRecordingId)) || null
    }
    if (!nextRec) {
      const firstTrack = Object.values(tracksMap)[0]
      if (firstTrack && firstTrack.recordings.length > 0) {
        // Mantener autoplay del último clip de la primera pista del día
        nextRec = firstTrack.recordings[firstTrack.recordings.length - 1]
      }
    }
    currentRecording.value = nextRec
  } catch (err) {
    if (reqSeq !== activeDayRequestSeq) return
    error.value = 'No se pudieron cargar las grabaciones del día seleccionado'
  } finally {
    if (reqSeq === activeDayRequestSeq) {
      loadingDay.value = false
    }
  }
}

const prevMonth = () => {
  if (calendarMonth.value === 0) {
    calendarMonth.value = 11
    calendarYear.value -= 1
  } else {
    calendarMonth.value -= 1
  }
  fetchMonthSummary(currentMonthKey.value).catch(() => {})
}

const nextMonth = () => {
  if (calendarMonth.value === 11) {
    calendarMonth.value = 0
    calendarYear.value += 1
  } else {
    calendarMonth.value += 1
  }
  fetchMonthSummary(currentMonthKey.value).catch(() => {})
}

const goToLatestDate = () => {
  if (latestDate.value) {
    selectDate(latestDate.value, true)
  }
}

const openDeepLinkedRecording = async (grabId, seekSec = 0) => {
  const res = await http.get(`/grabaciones/${grabId}`)
  const targetRaw = res.data
  if (!targetRaw || !targetRaw.creado_en) return false

  const dateStr = formatLocalDateKey(new Date(targetRaw.creado_en))
  const monthKey = dateStr.slice(0, 7)
  syncCalendarToDate(dateStr)

  if (seekSec > 0) {
    pendingSeekSeconds.value = seekSec
  }

  await Promise.all([
    fetchMonthSummary(monthKey).catch(() => {}),
    selectDate(dateStr, false, grabId),
  ])
  return true
}

watch(zoomLevel, () => {
  if (!timelineContainer.value) return
  
  const el = timelineContainer.value
  let centerPercent

  if (currentRecording.value) {
    const leftP = currentRecording.value._leftPercent
    const widthP = currentRecording.value._widthPercent
    centerPercent = (leftP + widthP / 2) / 100
  } else {
    const scrollCenterPx = el.scrollLeft + el.clientWidth / 2
    centerPercent = scrollCenterPx / el.scrollWidth
  }
  
  nextTick(() => {
    if (!timelineContainer.value) return
    el.scrollLeft = (centerPercent * el.scrollWidth) - (el.clientWidth / 2)
  })
})

const syncPlayerAndTimelineScroll = (rec) => {
  if (!rec) return

  if (timelineContainer.value) {
    const el = timelineContainer.value
    const leftP = rec._leftPercent
    const widthP = rec._widthPercent
    const centerPercent = (leftP + widthP / 2) / 100
    el.scrollTo({
      left: (centerPercent * el.scrollWidth) - (el.clientWidth / 2),
      behavior: 'smooth',
    })
  }

  if (pendingSeekSeconds.value !== null && videoPlayer.value) {
    const targetSec = pendingSeekSeconds.value
    pendingSeekSeconds.value = null
    const player = videoPlayer.value
    const applySeek = () => {
      player.currentTime = targetSec
      player.play().catch(() => {})
    }
    if (player.readyState >= 1) {
      applySeek()
    } else {
      player.addEventListener('loadedmetadata', applySeek, { once: true })
    }
  }
}

watch(currentRecording, async (newRec) => {
  updateClipDetections(newRec)
  if (!newRec) return
  await nextTick()
  syncPlayerAndTimelineScroll(newRec)
})

watch(loading, async (isLoading) => {
  if (!isLoading && currentRecording.value) {
    await nextTick()
    syncPlayerAndTimelineScroll(currentRecording.value)
  }
})

// Soportar navegación directa desde GeminiChatDrawer estando ya en /grabaciones
watch(
  () => [route.query.grabacionId, route.query.t],
  async ([newGrabId, newT], [oldGrabId, oldT]) => {
    if (!newGrabId || (newGrabId === oldGrabId && newT === oldT)) return
    const targetGrabId = Number(newGrabId)
    if (!targetGrabId) return
    const seekSec = Math.max(0, Number(newT) || 0)
    try {
      await openDeepLinkedRecording(targetGrabId, seekSec)
    } catch {}
  },
)

onMounted(async () => {
  window.addEventListener('resize', handleViewportResize)
  window.addEventListener('keydown', handleGrabacionesKeydown)
  handleViewportResize()
  try {
    const targetGrabId = Number(route.query.grabacionId)
    const seekSec = Math.max(0, Number(route.query.t) || 0)

    if (targetGrabId) {
      const opened = await openDeepLinkedRecording(targetGrabId, seekSec).catch(() => false)
      if (opened) {
        return
      }
    }

    // Carga inicial en UNA sola petición liviana: calendario del mes más reciente + grabaciones solo del último día
    const data = await fetchMonthSummary('', { includeLatest: true })
    if (data?.latestDate) {
      await selectDate(data.latestDate, true)
    } else {
      selectedDate.value = null
      dayTracks.value = {}
      currentRecording.value = null
    }
  } catch (err) {
    error.value = 'No se pudieron cargar las grabaciones'
  } finally {
    loading.value = false
  }
})

onUnmounted(() => {
  window.removeEventListener('resize', handleViewportResize)
  window.removeEventListener('keydown', handleGrabacionesKeydown)
})

const deleteGrabacion = async (g) => {
  if (!confirm('¿Estás seguro de que deseas eliminar esta grabación de forma permanente? Esto también la borrará de Google Drive.')) return
  
  try {
    await http.delete(`/grabaciones/${g.id}`)
    const dateStr = selectedDate.value
    if (dateStr) {
      const remaining = (dayRecordingsCache.get(dateStr) || []).filter((rec) => rec.id !== g.id)
      dayRecordingsCache.set(dateStr, remaining)

      const updatedTracks = buildDayTracksMap(remaining)
      dayTracks.value = updatedTracks

      // Actualizar contador del calendario local para este día
      const monthKey = dateStr.slice(0, 7)
      const currentMonthMap = { ...(monthSummaries.value[monthKey] || {}) }
      if (remaining.length > 0) {
        currentMonthMap[dateStr] = {
          clipsCount: remaining.length,
          sourcesCount: Object.keys(updatedTracks).length,
        }
      } else {
        delete currentMonthMap[dateStr]
      }
      monthSummaries.value = {
        ...monthSummaries.value,
        [monthKey]: currentMonthMap,
      }

      if (currentRecording.value?.id === g.id) {
        const firstTrack = Object.values(updatedTracks)[0]
        currentRecording.value = firstTrack && firstTrack.recordings.length > 0
          ? firstTrack.recordings[firstTrack.recordings.length - 1]
          : null
      }

      // Si el día quedó sin grabaciones, sincronizar calendario con el backend para actualizar latestDate
      if (remaining.length === 0) {
        const refreshed = await fetchMonthSummary(monthKey, { includeLatest: false, force: true })
        if (refreshed?.latestDate && refreshed.latestDate !== dateStr) {
          await selectDate(refreshed.latestDate, true)
        } else if (!refreshed?.latestDate) {
          selectedDate.value = null
          currentRecording.value = null
        }
      }
    }
  } catch (err) {
    console.error('Error eliminando grabación:', err)
    alert('Hubo un error al eliminar la grabación')
  }
}
</script>
