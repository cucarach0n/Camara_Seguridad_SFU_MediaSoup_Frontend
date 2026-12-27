<template>
  <div class="w-full max-w-[1440px] mx-auto animate-[fade-in_0.4s_ease-out] flex flex-col gap-4 sm:gap-5 pb-10">
    <!-- Cabecera -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-3 min-w-0">
        <div class="p-2.5 bg-gradient-to-br from-cyan-500 to-indigo-500 rounded-xl shadow-lg shadow-cyan-500/20 shrink-0">
          <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        <div class="min-w-0">
          <h2 class="text-xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-zinc-400 truncate">
            Métricas y Predicción IA
          </h2>
          <p class="text-zinc-500 text-xs sm:text-sm font-medium">
            Patrones de actividad horaria, anomalías en curso y pronóstico de picos para mañana
          </p>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <!-- Botón Fase 3: Interpretar tendencias con Gemini bajo demanda -->
        <button
          type="button"
          @click="runGeminiInterpretation"
          :disabled="loading || aiLoading || !resumen"
          class="px-3.5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-500 to-teal-500 hover:brightness-110 text-white shadow-lg shadow-indigo-500/20 transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <svg v-if="aiLoading" class="animate-spin w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          <span>{{ aiLoading ? 'Analizando...' : 'Interpretar con Gemini' }}</span>
        </button>

        <!-- Botón Fase 3 (Admin): Enviar resumen predictivo a Telegram -->
        <button
          v-if="authStore.isAdmin() && resumen?.telegramConfigured"
          type="button"
          @click="sendTelegramBriefing"
          :disabled="sendingTelegram"
          class="px-3 py-2 rounded-xl text-xs font-bold bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-400/30 transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          title="Enviar pronóstico de mañana por Telegram"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
          <span class="hidden sm:inline">{{ sendingTelegram ? 'Enviando...' : 'Briefing Telegram' }}</span>
        </button>

        <button
          type="button"
          @click="fetchAll"
          :disabled="loading"
          class="px-3 py-2 rounded-xl text-xs font-bold bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-white/10 transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <svg class="w-4 h-4" :class="{ 'animate-spin': loading }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span class="hidden sm:inline">Actualizar</span>
        </button>
      </div>
    </div>

    <!-- Barra de Filtros Globales (colapsable en móvil < md) -->
    <div class="bg-zinc-900/50 backdrop-blur-xl border border-white/5 rounded-2xl p-3 sm:p-4 flex flex-col gap-3 shadow-xl">
      <!-- Fila compacta móvil (< md) -->
      <div class="flex md:hidden items-center justify-between gap-2">
        <div class="flex gap-1 p-1 bg-zinc-950/80 border border-white/10 rounded-xl">
          <button
            v-for="d in dayOptions"
            :key="'mob-d-' + d"
            type="button"
            @click="setDays(d)"
            class="px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer"
            :class="filters.days === d ? 'bg-teal-500 text-zinc-950' : 'text-zinc-400'"
          >
            {{ d }}d
          </button>
        </div>

        <button
          type="button"
          @click="mobileFiltersOpen = !mobileFiltersOpen"
          class="h-9 px-3 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
          :class="mobileFiltersOpen || activeFilterCount > 0
            ? 'bg-teal-500/15 border-teal-500/40 text-teal-200'
            : 'bg-zinc-950/80 border-white/10 text-zinc-300'"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
          </svg>
          <span>Filtros</span>
          <span
            v-if="activeFilterCount > 0"
            class="px-1.5 py-0.5 rounded-full bg-teal-500 text-zinc-950 text-[10px] font-mono font-black leading-none"
          >
            {{ activeFilterCount }}
          </span>
        </button>
      </div>

      <!-- Filtros completos -->
      <div
        class="flex-wrap items-center gap-2.5 sm:gap-3"
        :class="mobileFiltersOpen ? 'flex pt-2 border-t border-white/5 md:pt-0 md:border-t-0' : 'hidden md:flex'"
      >
        <!-- Rango de días (desktop) -->
        <div class="hidden md:flex gap-1 p-1 bg-zinc-950/80 border border-white/10 rounded-xl">
          <button
            v-for="d in dayOptions"
            :key="'desk-d-' + d"
            type="button"
            @click="setDays(d)"
            class="px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer"
            :class="filters.days === d ? 'bg-teal-500 text-zinc-950' : 'text-zinc-400 hover:text-white'"
          >
            {{ d }} días
          </button>
        </div>

        <!-- Categorías -->
        <div class="flex items-center gap-1.5 flex-wrap">
          <button
            v-for="cat in categoryFilters"
            :key="cat.value"
            type="button"
            @click="setCategoria(cat.value)"
            class="px-2.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center gap-1.5"
            :class="filters.categoria === cat.value
              ? cat.activeClass
              : 'bg-zinc-950/70 text-zinc-400 border-white/5 hover:text-zinc-200'"
          >
            <span v-if="cat.dotClass" class="w-1.5 h-1.5 rounded-full" :class="cat.dotClass"></span>
            <span>{{ cat.label }}</span>
          </button>
        </div>

        <!-- Selector de Cámara -->
        <select
          v-model="filters.transmisionId"
          @change="fetchAll"
          class="bg-zinc-950/80 border border-white/10 rounded-xl px-3 py-1.5 text-xs font-medium text-zinc-200 focus:outline-none focus:border-teal-500/50"
        >
          <option value="">Todas las cámaras</option>
          <option v-for="cam in availableCameras" :key="cam.id" :value="String(cam.id)">
            {{ cam.nombre }}{{ cam.eliminada ? ' (Eliminada)' : '' }}
          </option>
        </select>

        <!-- Selector de Usuario (ADMIN) -->
        <select
          v-if="authStore.isAdmin() && availableUsers.length > 0"
          v-model="filters.userId"
          @change="fetchAll"
          class="bg-zinc-950/80 border border-white/10 rounded-xl px-3 py-1.5 text-xs font-medium text-zinc-200 focus:outline-none focus:border-teal-500/50"
        >
          <option value="">Todos los usuarios</option>
          <option v-for="u in availableUsers" :key="u.id" :value="String(u.id)">
            {{ u.username }}
          </option>
        </select>

        <!-- Excluir falsas alarmas IA -->
        <label class="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer select-none px-2.5 py-1.5 rounded-xl bg-zinc-950/60 border border-white/5 md:ml-auto">
          <input
            v-model="filters.excludeFalseAlarms"
            @change="fetchAll"
            type="checkbox"
            class="w-3.5 h-3.5 accent-teal-500 cursor-pointer"
          />
          <span>Excluir falsas alarmas IA</span>
        </label>
      </div>
    </div>

    <!-- Aviso de Telegram -->
    <div
      v-if="telegramNotice"
      class="px-4 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2"
      :class="telegramNotice.type === 'error'
        ? 'bg-red-500/10 border-red-500/30 text-red-300'
        : 'bg-sky-500/10 border-sky-400/30 text-sky-200'"
    >
      <span>{{ telegramNotice.message }}</span>
      <button type="button" @click="telegramNotice = null" class="text-zinc-400 hover:text-white cursor-pointer">✕</button>
    </div>

    <!-- Tarjeta de Interpretación Ejecutiva Gemini (Fase 3) -->
    <div
      v-if="aiInterpretation || aiError"
      class="bg-indigo-950/35 border border-indigo-400/30 rounded-2xl p-4 shadow-xl flex flex-col gap-2.5"
    >
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span class="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
          <h3 class="text-xs sm:text-sm font-black uppercase tracking-wider text-indigo-200">
            Diagnóstico Ejecutivo Gemini
          </h3>
          <span v-if="aiInterpretation?.modelo" class="text-[10px] font-mono text-zinc-400">
            {{ aiInterpretation.modelo }} · S/ {{ Number(aiInterpretation.costo_pen || 0).toFixed(4) }}
          </span>
        </div>
        <button
          type="button"
          @click="aiInterpretation = null; aiError = ''"
          class="w-7 h-7 rounded-lg bg-zinc-900/80 hover:bg-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center cursor-pointer text-xs"
        >
          ✕
        </button>
      </div>
      <div v-if="aiError" class="text-xs text-red-300">{{ aiError }}</div>
      <div
        v-else
        class="text-xs sm:text-sm text-zinc-200 leading-relaxed prose-sm"
        v-html="renderSafeMarkdown(aiInterpretation.interpretacion)"
      ></div>
    </div>

    <!-- Carga / Error -->
    <div v-if="loading && !resumen" class="py-24 flex justify-center items-center">
      <svg class="animate-spin h-10 w-10 text-teal-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
      </svg>
    </div>

    <div v-else-if="error" class="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-sm font-medium">
      {{ error }}
    </div>

    <template v-else-if="resumen && prediccion">
      <!-- BLOQUE 1: Tarjetas KPI Ejecutivas -->
      <div class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
        <!-- KPI 1: Actividad Total -->
        <div class="bg-zinc-900/50 backdrop-blur-xl border border-white/5 rounded-2xl p-4 flex flex-col justify-between gap-2 shadow-lg">
          <span class="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Actividad ({{ filters.days }}d)</span>
          <div class="flex items-baseline gap-2 flex-wrap">
            <span class="text-2xl sm:text-3xl font-mono font-black text-white">{{ resumen.kpis.totalEvents }}</span>
            <span
              class="text-[11px] font-mono font-bold px-1.5 py-0.5 rounded-md"
              :class="resumen.kpis.deltaPercent > 0
                ? 'bg-amber-500/15 text-amber-300'
                : resumen.kpis.deltaPercent < 0
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : 'bg-zinc-800 text-zinc-400'"
            >
              {{ resumen.kpis.deltaPercent > 0 ? '+' : '' }}{{ resumen.kpis.deltaPercent }}%
            </span>
          </div>
          <span class="text-[11px] text-zinc-500 font-mono">
            {{ resumen.kpis.avgEventsPerDay }}/día · {{ resumen.kpis.totalObjects }} objetos
          </span>
        </div>

        <!-- KPI 2: Hora Pico Histórica -->
        <div class="bg-zinc-900/50 backdrop-blur-xl border border-white/5 rounded-2xl p-4 flex flex-col justify-between gap-2 shadow-lg">
          <span class="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Hora Pico Histórica</span>
          <div class="text-xl sm:text-2xl font-mono font-black text-teal-300 leading-tight">
            {{ resumen.kpis.peakHour ? resumen.kpis.peakHour.label : 'Sin datos' }}
          </div>
          <span class="text-[11px] text-zinc-500 font-mono">
            <template v-if="resumen.kpis.peakHour">
              Prom. {{ resumen.kpis.peakHour.avgPerDay }}/día · {{ formatCat(resumen.kpis.peakHour.dominantCategory) }}
            </template>
            <template v-else>Sin actividad registrada</template>
          </span>
        </div>

        <!-- KPI 3: Pico Predicho Mañana -->
        <div class="bg-zinc-900/60 backdrop-blur-xl border border-teal-500/25 rounded-2xl p-4 flex flex-col justify-between gap-2 shadow-lg col-span-2 md:col-span-1">
          <div class="flex items-center justify-between gap-1">
            <span class="text-[11px] font-bold uppercase tracking-wider text-teal-300 truncate">
              Pico Mañana ({{ prediccion.targetDayName }})
            </span>
            <span
              class="text-[9px] font-black uppercase px-1.5 py-0.5 rounded border shrink-0"
              :class="confidenceBadgeClass(prediccion.confidence)"
            >
              {{ prediccion.confidence }}
            </span>
          </div>
          <div class="text-xl sm:text-2xl font-mono font-black text-white leading-tight">
            {{ prediccion.peakWindow ? prediccion.peakWindow.label : 'Recopilando...' }}
          </div>
          <span class="text-[11px] text-zinc-400 font-mono">
            <template v-if="prediccion.peakWindow">
              ~{{ prediccion.peakWindow.lowTotal }}–{{ prediccion.peakWindow.highTotal }} ev · Total día ~{{ prediccion.totalExpectedTomorrow }}
            </template>
            <template v-else>{{ prediccion.historyDaysCount }} días de historial (mín. 3)</template>
          </span>
        </div>

        <!-- KPI 4: Riesgo y Falsas Alarmas -->
        <div class="bg-zinc-900/50 backdrop-blur-xl border border-white/5 rounded-2xl p-4 flex flex-col justify-between gap-2 shadow-lg">
          <span class="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Riesgo & Calidad IA</span>
          <div class="flex items-baseline gap-2">
            <span
              class="text-2xl sm:text-3xl font-mono font-black"
              :class="resumen.kpis.highRiskCount > 0 ? 'text-orange-400' : 'text-emerald-400'"
            >
              {{ resumen.kpis.highRiskCount }}
            </span>
            <span class="text-[11px] text-zinc-400 font-semibold">Alto/Crít.</span>
          </div>
          <span class="text-[11px] text-zinc-500 font-mono">
            Falsas alarmas: <strong class="text-zinc-300">{{ resumen.kpis.falseAlarmRate }}%</strong>
          </span>
        </div>

        <!-- KPI 5: Almacenamiento y Cobertura -->
        <div class="bg-zinc-900/50 backdrop-blur-xl border border-white/5 rounded-2xl p-4 flex flex-col justify-between gap-2 shadow-lg">
          <span class="text-[11px] font-bold uppercase tracking-wider text-zinc-400">DVR & Cobertura</span>
          <div class="flex items-baseline gap-1.5">
            <span class="text-2xl sm:text-3xl font-mono font-black text-white">{{ resumen.kpis.totalGB }}</span>
            <span class="text-xs font-mono text-zinc-400">GB</span>
          </div>
          <span class="text-[11px] text-zinc-500 font-mono">
            {{ resumen.kpis.avgGbPerDay }} GB/d · Cob. {{ resumen.kpis.coveragePercent }}%
          </span>
        </div>
      </div>

      <!-- BLOQUE 2: Pronóstico para Mañana (24h Chart.js) + Anomalías Hoy & Pronóstico por Cámara -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <!-- Gráfico Pronóstico Horario 24h -->
        <div class="lg:col-span-8 bg-zinc-900/50 backdrop-blur-xl border border-white/5 rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col gap-3">
          <div class="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 class="text-sm sm:text-base font-black text-white flex items-center gap-2">
                <span class="w-2 h-2 rounded-full bg-teal-400"></span>
                Pronóstico de Actividad — Mañana {{ prediccion.targetDayName }} ({{ prediccion.targetDate }})
              </h3>
              <p class="text-[11px] text-zinc-400 mt-0.5">
                Modelo EWMA estacional con {{ prediccion.historyDaysCount }} días analizados ({{ prediccion.sameWeekdaySamples }} {{ prediccion.targetDayName.toLowerCase() }}s previos) y corrección de cobertura DVR.
              </p>
            </div>
            <div v-if="prediccion.quietWindow && prediccion.confidence !== 'insuficiente'" class="px-2.5 py-1 rounded-lg bg-zinc-950/80 border border-white/10 text-[10px] font-mono text-zinc-300">
              Más tranquilo: <strong class="text-emerald-300">{{ prediccion.quietWindow.label }}</strong>
            </div>
          </div>

          <div
            v-if="prediccion.confidence === 'insuficiente'"
            class="h-64 rounded-2xl border border-dashed border-white/10 bg-zinc-950/40 flex flex-col items-center justify-center text-center p-6 gap-2"
          >
            <svg class="w-10 h-10 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p class="text-sm font-bold text-zinc-300">Recopilando historial para predicción</p>
            <p class="text-xs text-zinc-500 max-w-md">
              Actualmente hay {{ prediccion.historyDaysCount }} día(s) con actividad previa. Se necesitan al menos 3 días históricos para proyectar los picos de mañana con confiabilidad.
            </p>
          </div>
          <ForecastChart
            v-else
            :hourly-forecast="prediccion.hourlyForecast"
            :peak-hour="prediccion.peakHour?.hour ?? null"
          />
        </div>

        <!-- Columna Derecha: Anomalías de Hoy + Pronóstico por Cámara -->
        <div class="lg:col-span-4 flex flex-col gap-4">
          <!-- Monitor de Anomalías de Hoy -->
          <div class="bg-zinc-900/50 backdrop-blur-xl border border-white/5 rounded-2xl p-4 shadow-xl flex flex-col gap-2.5">
            <div class="flex items-center justify-between gap-2">
              <h3 class="text-xs sm:text-sm font-black uppercase tracking-wider text-zinc-200 flex items-center gap-1.5">
                <span
                  class="w-2 h-2 rounded-full"
                  :class="prediccion.todayAnomalies.length > 0 ? 'bg-rose-500 animate-ping' : 'bg-emerald-400'"
                ></span>
                Anomalías de Hoy
              </h3>
              <span class="text-[10px] font-mono text-zinc-500">{{ prediccion.todayDate }}</span>
            </div>

            <div v-if="prediccion.todayAnomalies.length > 0" class="space-y-2 max-h-44 overflow-y-auto custom-scrollbar pr-1">
              <button
                v-for="anom in prediccion.todayAnomalies"
                :key="anom.hour"
                type="button"
                @click="openGalleryForDate(prediccion.todayDate)"
                class="w-full text-left p-2.5 rounded-xl border transition cursor-pointer flex items-center justify-between gap-2"
                :class="anom.severity === 'severe'
                  ? 'bg-rose-500/15 border-rose-500/40 hover:bg-rose-500/25'
                  : 'bg-amber-500/10 border-amber-500/30 hover:bg-amber-500/20'"
              >
                <div class="min-w-0">
                  <div class="text-xs font-bold text-white font-mono">{{ anom.label }}</div>
                  <div class="text-[11px] text-zinc-300">
                    <strong>{{ anom.actual }}</strong> ev vs {{ anom.expected }} esperados
                    <span class="font-mono text-rose-300">(+{{ anom.ratioPercent }}%)</span>
                  </div>
                </div>
                <span
                  class="text-[9px] font-black uppercase px-1.5 py-0.5 rounded shrink-0"
                  :class="anom.severity === 'severe' ? 'bg-rose-500 text-white' : 'bg-amber-400 text-zinc-950'"
                >
                  {{ anom.severity === 'severe' ? 'Severa' : 'Alta' }}
                </span>
              </button>
            </div>
            <div v-else class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 flex items-center gap-2">
              <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
              <span>Actividad dentro del rango habitual en lo que va de hoy.</span>
            </div>
          </div>

          <!-- Pronóstico por Cámara para Mañana -->
          <div class="bg-zinc-900/50 backdrop-blur-xl border border-white/5 rounded-2xl p-4 shadow-xl flex-1 flex flex-col gap-2.5">
            <h3 class="text-xs sm:text-sm font-black uppercase tracking-wider text-zinc-200">
              Pronóstico Mañana por Cámara
            </h3>
            <div v-if="prediccion.cameraForecast.length > 0" class="space-y-1.5 overflow-y-auto custom-scrollbar max-h-48 pr-1">
              <button
                v-for="cf in prediccion.cameraForecast"
                :key="cf.transmisionId"
                type="button"
                @click="filterByCamera(cf.transmisionId)"
                class="w-full text-left px-3 py-2 rounded-xl bg-zinc-950/60 hover:bg-zinc-800/80 border border-white/5 transition flex items-center justify-between gap-2 cursor-pointer"
                title="Filtrar métricas por esta cámara"
              >
                <div class="min-w-0">
                  <div class="text-xs font-bold text-zinc-100 truncate">{{ cf.nombre }}</div>
                  <div class="text-[10px] font-mono text-zinc-400">
                    Pico: <span class="text-teal-300">{{ cf.peakHour ? cf.peakHour.label : 'N/A' }}</span>
                  </div>
                </div>
                <div class="text-right shrink-0">
                  <span class="text-sm font-mono font-black text-white">~{{ cf.totalExpectedTomorrow }}</span>
                  <span class="block text-[9px] text-zinc-500 uppercase">ev/día</span>
                </div>
              </button>
            </div>
            <p v-else class="text-xs text-zinc-500 py-3">Sin suficiente historial individual por cámara.</p>
          </div>
        </div>
      </div>

      <!-- BLOQUE 3: Mapa de Calor Semanal (7 días x 24 horas) -->
      <div class="bg-zinc-900/50 backdrop-blur-xl border border-white/5 rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col gap-3">
        <div>
          <h3 class="text-sm sm:text-base font-black text-white">
            Mapa de Calor Semanal (Día × Hora)
          </h3>
          <p class="text-[11px] text-zinc-400">
            Concentración de actividad por día de la semana y franja horaria durante los últimos {{ filters.days }} días.
          </p>
        </div>
        <ActivityHeatmap :rows="resumen.heatmap.rows" :max="resumen.heatmap.max" />
      </div>

      <!-- BLOQUE 4: Tendencia Diaria (Chart.js Bar + Line) + Riesgo (Doughnut) y Etiquetas -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div class="lg:col-span-8 bg-zinc-900/50 backdrop-blur-xl border border-white/5 rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col gap-3">
          <div>
            <h3 class="text-sm sm:text-base font-black text-white">
              Tendencia Diaria por Categoría y Media Móvil (7d)
            </h3>
            <p class="text-[11px] text-zinc-400">
              Haz clic sobre cualquier barra diaria para inspeccionar sus capturas en la Galería.
            </p>
          </div>
          <DailyTrendChart :daily-trend="resumen.dailyTrend" @select-date="openGalleryForDate" />
        </div>

        <div class="lg:col-span-4 bg-zinc-900/50 backdrop-blur-xl border border-white/5 rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col gap-4">
          <div>
            <h3 class="text-sm sm:text-base font-black text-white mb-2">Clasificación de Riesgo Gemini</h3>
            <RiskDoughnutChart :distribution="resumen.riskDistribution" />
          </div>

          <div class="pt-3 border-t border-white/10">
            <h4 class="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">Etiquetas Frecuentes IA</h4>
            <div v-if="resumen.topTags.length > 0" class="flex flex-wrap gap-1.5">
              <button
                v-for="t in resumen.topTags"
                :key="t.tag"
                type="button"
                @click="openGalleryForTag(t.tag)"
                class="px-2 py-1 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/30 border border-indigo-400/25 text-[11px] text-indigo-200 transition cursor-pointer flex items-center gap-1"
                :title="`Buscar #${t.tag} en Galería`"
              >
                <span>#{{ t.tag }}</span>
                <span class="font-mono text-[10px] text-indigo-300/80">{{ t.count }}</span>
              </button>
            </div>
            <p v-else class="text-xs text-zinc-500">Sin etiquetas Gemini registradas en el período.</p>
          </div>
        </div>
      </div>

      <!-- BLOQUE 5: Ranking de Cámaras (con Calibración) + Proyección de Almacenamiento y Gasto IA -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <!-- Ranking de Cámaras -->
        <div class="lg:col-span-7 bg-zinc-900/50 backdrop-blur-xl border border-white/5 rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col gap-3">
          <h3 class="text-sm sm:text-base font-black text-white">Ranking y Salud por Cámara</h3>
          <div v-if="resumen.cameraRanking.length > 0" class="space-y-2.5">
            <div
              v-for="cam in resumen.cameraRanking"
              :key="`${cam.transmisionId}-${cam.nombre}`"
              class="p-3 rounded-xl bg-zinc-950/60 border border-white/5 flex flex-col gap-2"
            >
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2 min-w-0">
                  <button
                    v-if="cam.transmisionId"
                    type="button"
                    @click="filterByCamera(cam.transmisionId)"
                    class="text-xs sm:text-sm font-bold text-white hover:text-teal-300 transition truncate cursor-pointer"
                  >
                    {{ cam.nombre }}
                  </button>
                  <span v-else class="text-xs sm:text-sm font-bold text-white truncate">{{ cam.nombre }}</span>
                  <span
                    v-if="cam.eliminada"
                    class="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30"
                  >
                    Eliminada
                  </span>
                </div>
                <div class="flex items-center gap-3 text-xs font-mono">
                  <span class="text-white font-black">{{ cam.eventos }} <span class="text-zinc-500 font-normal">ev</span></span>
                  <span class="text-teal-300">{{ cam.peakHour || '—' }}</span>
                  <span class="text-zinc-400">{{ cam.storageGB }} GB</span>
                  <span
                    :class="cam.falseAlarmRate >= 35 ? 'text-amber-300 font-bold' : 'text-zinc-400'"
                    title="Porcentaje de falsas alarmas descartadas por Gemini"
                  >
                    FA {{ cam.falseAlarmRate }}%
                  </span>
                </div>
              </div>
              <div
                v-if="cam.calibrationTip"
                class="px-2.5 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/25 text-[11px] text-amber-200 flex items-center gap-2"
              >
                <svg class="w-3.5 h-3.5 shrink-0 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span>{{ cam.calibrationTip }}</span>
              </div>
            </div>
          </div>
          <p v-else class="text-xs text-zinc-500 py-6 text-center">No hay actividad de cámaras en este rango.</p>
        </div>

        <!-- Proyecciones Operativas (Almacenamiento DVR, Gemini y Postproceso) -->
        <div class="lg:col-span-5 bg-zinc-900/50 backdrop-blur-xl border border-white/5 rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col gap-4">
          <h3 class="text-sm sm:text-base font-black text-white">Proyección Operativa Mensual</h3>

          <!-- Proyección DVR -->
          <div class="p-3.5 rounded-xl bg-zinc-950/60 border border-white/5 space-y-2">
            <div class="flex items-center justify-between text-xs">
              <span class="font-bold text-zinc-300">Almacenamiento DVR (30 días est.)</span>
              <span class="font-mono font-black text-teal-300">~{{ resumen.storageAndAi.projectedGbMonth }} GB/mes</span>
            </div>
            <div class="grid grid-cols-3 gap-2 text-center pt-1">
              <div class="bg-zinc-900/80 rounded-lg p-2">
                <span class="block text-[10px] text-zinc-500 uppercase">Clips</span>
                <span class="text-xs font-mono font-bold text-white">{{ resumen.kpis.totalClips }}</span>
              </div>
              <div class="bg-zinc-900/80 rounded-lg p-2">
                <span class="block text-[10px] text-zinc-500 uppercase">En Drive</span>
                <span class="text-xs font-mono font-bold text-blue-300">{{ resumen.kpis.drivePercent }}%</span>
              </div>
              <div class="bg-zinc-900/80 rounded-lg p-2">
                <span class="block text-[10px] text-zinc-500 uppercase">Horas rec</span>
                <span class="text-xs font-mono font-bold text-zinc-200">{{ resumen.kpis.recordedHours }}h</span>
              </div>
            </div>
          </div>

          <!-- Proyección Gasto Gemini -->
          <div v-if="resumen.storageAndAi.gemini" class="p-3.5 rounded-xl bg-zinc-950/60 border border-white/5 space-y-2">
            <div class="flex items-center justify-between text-xs">
              <span class="font-bold text-zinc-300">Consumo Gemini (mes actual)</span>
              <span class="font-mono font-bold text-indigo-300">
                S/ {{ resumen.storageAndAi.gemini.monthPen.toFixed(2) }} / S/ {{ resumen.storageAndAi.gemini.monthlyBudgetPen.toFixed(0) }}
              </span>
            </div>
            <div class="w-full h-2 rounded-full bg-zinc-900 overflow-hidden">
              <div
                class="h-full rounded-full transition-all"
                :class="resumen.storageAndAi.gemini.percentOfBudget >= 85
                  ? 'bg-red-500'
                  : resumen.storageAndAi.gemini.percentOfBudget >= 60
                    ? 'bg-amber-400'
                    : 'bg-indigo-400'"
                :style="{ width: Math.min(100, resumen.storageAndAi.gemini.percentOfBudget) + '%' }"
              ></div>
            </div>
            <div class="flex items-center justify-between text-[11px] font-mono text-zinc-400">
              <span>{{ resumen.storageAndAi.gemini.monthCalls }} llamadas este mes</span>
              <span>Proy. fin de mes: <strong class="text-zinc-200">S/ {{ resumen.storageAndAi.gemini.projectedMonthPen.toFixed(2) }}</strong></span>
            </div>
          </div>

          <!-- Postproceso Qwen2.5-VL -->
          <div class="p-3.5 rounded-xl bg-zinc-950/60 border border-white/5 flex items-center justify-between gap-2 text-xs">
            <div>
              <span class="font-bold text-zinc-300 block">Postproceso Colab (Qwen IA)</span>
              <span class="text-[11px] text-zinc-500">
                {{ resumen.storageAndAi.postproceso.completado }} completados · {{ resumen.storageAndAi.postproceso.pendiente }} pendientes
              </span>
            </div>
            <span class="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-mono font-bold text-[11px]">
              +{{ resumen.storageAndAi.postproceso.deteccionesCreadas }} det
            </span>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { http } from '../api/http'
import { useAuthStore } from '../stores/auth.store'
import { renderSafeMarkdown } from '../utils/safeMarkdown'
import ForecastChart from '../components/metricas/ForecastChart.vue'
import DailyTrendChart from '../components/metricas/DailyTrendChart.vue'
import RiskDoughnutChart from '../components/metricas/RiskDoughnutChart.vue'
import ActivityHeatmap from '../components/metricas/ActivityHeatmap.vue'

const router = useRouter()
const authStore = useAuthStore()

const loading = ref(true)
const error = ref('')
const resumen = ref(null)
const prediccion = ref(null)
const mobileFiltersOpen = ref(false)

const aiLoading = ref(false)
const aiError = ref('')
const aiInterpretation = ref(null)

const sendingTelegram = ref(false)
const telegramNotice = ref(null)

const dayOptions = [7, 14, 30, 60]

const filters = ref({
  days: 30,
  transmisionId: '',
  categoria: '',
  userId: '',
  excludeFalseAlarms: true,
})

const categoryFilters = [
  { value: '', label: 'Todos', dotClass: '', activeClass: 'bg-zinc-800 text-white border-white/20' },
  { value: 'persona', label: 'Personas', dotClass: 'bg-teal-400', activeClass: 'bg-teal-500/20 text-teal-300 border-teal-500/40' },
  { value: 'animal', label: 'Animales', dotClass: 'bg-amber-400', activeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/40' },
  { value: 'vehiculo', label: 'Vehículos', dotClass: 'bg-purple-400', activeClass: 'bg-purple-500/20 text-purple-300 border-purple-500/40' },
]

const availableCameras = computed(() => resumen.value?.cameras || [])
const availableUsers = computed(() => resumen.value?.users || [])

const activeFilterCount = computed(() => {
  let c = 0
  if (filters.value.categoria) c++
  if (filters.value.transmisionId) c++
  if (filters.value.userId) c++
  if (!filters.value.excludeFalseAlarms) c++
  return c
})

const formatCat = (cat) => {
  const map = { persona: 'Personas', animal: 'Animales', vehiculo: 'Vehículos', otro: 'Otros' }
  return map[cat] || 'Sin categoría'
}

const confidenceBadgeClass = (conf) => {
  if (conf === 'alta') return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
  if (conf === 'media') return 'bg-teal-500/20 text-teal-300 border-teal-500/40'
  if (conf === 'baja') return 'bg-amber-500/20 text-amber-300 border-amber-500/40'
  return 'bg-zinc-800 text-zinc-400 border-white/10'
}

const buildQueryParams = () => {
  const params = {
    days: filters.value.days,
    excludeFalseAlarms: filters.value.excludeFalseAlarms ? 'true' : 'false',
  }
  if (filters.value.transmisionId) params.transmisionId = filters.value.transmisionId
  if (filters.value.categoria) params.categoria = filters.value.categoria
  if (filters.value.userId) params.userId = filters.value.userId
  return params
}

const fetchAll = async () => {
  loading.value = true
  error.value = ''
  try {
    const params = buildQueryParams()
    const [resSummary, resPred] = await Promise.all([
      http.get('/metricas/resumen', { params }),
      http.get('/metricas/prediccion', { params }),
    ])
    resumen.value = resSummary.data
    prediccion.value = resPred.data
  } catch (err) {
    error.value = err.response?.data?.message || 'No se pudieron cargar las métricas de actividad'
  } finally {
    loading.value = false
  }
}

const setDays = (d) => {
  filters.value.days = d
  fetchAll()
}

const setCategoria = (cat) => {
  filters.value.categoria = cat
  fetchAll()
}

const filterByCamera = (transmisionId) => {
  const next = String(transmisionId || '')
  filters.value.transmisionId = filters.value.transmisionId === next ? '' : next
  fetchAll()
}

const openGalleryForDate = (dateStr) => {
  const query = { desde: dateStr, hasta: dateStr }
  if (filters.value.transmisionId) query.transmisionId = filters.value.transmisionId
  if (filters.value.categoria) query.categoria = filters.value.categoria
  router.push({ path: '/galeria', query })
}

const openGalleryForTag = (tag) => {
  const query = { q: tag }
  if (filters.value.transmisionId) query.transmisionId = filters.value.transmisionId
  router.push({ path: '/galeria', query })
}

const runGeminiInterpretation = async () => {
  if (aiLoading.value) return
  aiLoading.value = true
  aiError.value = ''
  try {
    const res = await http.post('/metricas/interpretar-ia', buildQueryParams())
    aiInterpretation.value = res.data
  } catch (err) {
    aiError.value = err.response?.data?.message || 'No se pudo generar la interpretación con Gemini'
  } finally {
    aiLoading.value = false
  }
}

const sendTelegramBriefing = async () => {
  if (sendingTelegram.value) return
  sendingTelegram.value = true
  telegramNotice.value = null
  try {
    const res = await http.post('/metricas/enviar-briefing')
    if (res.data?.sentTelegram) {
      telegramNotice.value = { type: 'success', message: 'Resumen predictivo de mañana enviado correctamente a Telegram.' }
    } else if (res.data?.skipped) {
      telegramNotice.value = { type: 'error', message: res.data.reason || 'Historial insuficiente para enviar briefing.' }
    } else {
      telegramNotice.value = { type: 'error', message: 'No se pudo enviar a Telegram. Verifica TELEGRAM_BOT_TOKEN y TELEGRAM_CHAT_ID.' }
    }
  } catch (err) {
    telegramNotice.value = { type: 'error', message: err.response?.data?.message || 'Error enviando resumen a Telegram' }
  } finally {
    sendingTelegram.value = false
  }
}

onMounted(() => {
  fetchAll()
})
</script>
