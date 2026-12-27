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

      <div class="flex flex-wrap items-center gap-2.5">
        <!-- Medidor de Cuota Mensual Gemini -->
        <div
          v-if="geminiUsage"
          class="px-3 py-1.5 rounded-xl bg-zinc-900/90 border border-white/10 flex items-center gap-2.5"
          :title="`Consumido: S/ ${geminiUsage.monthPen.toFixed(2)} de tope preventivo S/ ${geminiUsage.monthlyBudgetPen.toFixed(2)} (Plan S/ ${geminiUsage.planLimitPen.toFixed(2)}) · ${geminiUsage.monthCalls} llamadas este mes`"
        >
          <div class="text-right leading-tight">
            <span class="text-[10px] text-zinc-400 font-semibold block">Cuota Gemini (mes)</span>
            <span class="text-xs font-mono font-bold" :class="geminiUsage.budgetExceeded ? 'text-red-400' : 'text-indigo-300'">
              S/ {{ geminiUsage.monthPen.toFixed(2) }} / S/ {{ geminiUsage.monthlyBudgetPen.toFixed(0) }}
            </span>
          </div>
          <div class="w-16 h-2 rounded-full bg-zinc-800 overflow-hidden">
            <div
              class="h-full rounded-full transition-all"
              :class="geminiUsage.percentOfBudget >= 85 ? 'bg-red-500' : geminiUsage.percentOfBudget >= 60 ? 'bg-amber-400' : 'bg-indigo-400'"
              :style="{ width: Math.min(100, geminiUsage.percentOfBudget) + '%' }"
            ></div>
          </div>
        </div>

        <button
          type="button"
          @click="openSummaryModal"
          class="px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-200 border border-indigo-400/30 transition flex items-center gap-1.5 cursor-pointer"
        >
          <span>Resumen IA del día</span>
        </button>

        <button
          type="button"
          @click="openChatDrawer(null)"
          class="px-3.5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-500 to-teal-500 hover:brightness-110 text-white shadow-lg shadow-indigo-500/20 transition flex items-center gap-1.5 cursor-pointer"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
          Asistente IA
        </button>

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
    </div>

    <!-- Barra de Filtros (Colapsable en móvil < md, siempre expandida en >= md) -->
    <div class="bg-zinc-900/50 backdrop-blur-xl border border-white/5 rounded-2xl p-3 sm:p-4 flex flex-col gap-3 shadow-xl">
      <!-- Fila compacta móvil (< md): búsqueda rápida + botón Filtros -->
      <div class="flex md:hidden items-center gap-2">
        <div class="relative flex-1 min-w-0">
          <input
            v-model="filters.q"
            @keyup.enter="resetAndFetch"
            type="text"
            placeholder="Buscar en IA (mochila, puerta...)"
            class="w-full bg-zinc-950/80 border border-white/10 focus:border-indigo-400/50 rounded-xl pl-3 pr-16 py-2 text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none"
          />
          <button
            type="button"
            @click="resetAndFetch"
            class="absolute right-1.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 cursor-pointer"
          >
            Buscar
          </button>
        </div>

        <button
          type="button"
          @click="mobileFiltersOpen = !mobileFiltersOpen"
          class="h-10 px-3 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
          :class="mobileFiltersOpen || activeFiltersCount > 0
            ? 'bg-teal-500/15 border-teal-500/40 text-teal-200'
            : 'bg-zinc-950/80 border-white/10 text-zinc-300'"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
          </svg>
          <span>Filtros</span>
          <span
            v-if="activeFiltersCount > 0"
            class="px-1.5 py-0.5 rounded-full bg-teal-500 text-zinc-950 text-[10px] font-mono font-black leading-none"
          >
            {{ activeFiltersCount }}
          </span>
        </button>
      </div>

      <!-- Contenedor de filtros detallados -->
      <div
        class="flex-col gap-3"
        :class="mobileFiltersOpen ? 'flex pt-2 border-t border-white/5 md:pt-0 md:border-t-0' : 'hidden md:flex'"
      >
        <div class="flex flex-wrap items-center gap-2.5 sm:gap-3">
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
          <div class="flex items-center gap-2 flex-wrap md:ml-auto">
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

        <!-- Fila 2: Búsqueda semántica Gemini (escritorio), Riesgo y Falsas Alarmas -->
        <div class="flex flex-wrap items-center gap-3 pt-2 border-t border-white/5">
          <div class="hidden md:block relative flex-1 min-w-[220px]">
            <input
              v-model="filters.q"
              @keyup.enter="resetAndFetch"
              type="text"
              placeholder="Buscar en descripciones/etiquetas IA (ej. mochila, repartidor, puerta, noche)..."
              class="w-full bg-zinc-950/80 border border-white/10 focus:border-indigo-400/50 rounded-xl pl-3 pr-20 py-1.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none"
            />
            <button
              type="button"
              @click="resetAndFetch"
              class="absolute right-1.5 top-1/2 -translate-y-1/2 px-2.5 py-0.5 rounded-lg text-[11px] font-bold bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 cursor-pointer"
            >
              Buscar
            </button>
          </div>

          <select
            v-model="filters.riesgo"
            @change="resetAndFetch"
            class="bg-zinc-950/80 border border-white/10 rounded-xl px-3 py-1.5 text-xs font-medium text-zinc-200 focus:outline-none focus:border-indigo-400/50"
          >
            <option value="">Todos los riesgos IA</option>
            <option value="critico">Riesgo Crítico</option>
            <option value="alto">Riesgo Alto</option>
            <option value="medio">Riesgo Medio</option>
            <option value="bajo">Riesgo Bajo</option>
          </select>

          <label class="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer select-none px-2.5 py-1.5 rounded-xl bg-zinc-950/60 border border-white/5">
            <input
              v-model="filters.ocultarFalsas"
              @change="resetAndFetch"
              type="checkbox"
              class="w-3.5 h-3.5 accent-indigo-500 cursor-pointer"
            />
            <span>Ocultar falsas alarmas IA</span>
          </label>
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

          <!-- Badge Riesgo / Falsa Alarma Gemini -->
          <div
            v-if="item.gemini_falsa_alarma === true"
            class="absolute bottom-2 left-2 px-1.5 py-0.5 rounded bg-zinc-900/90 text-[9px] font-bold uppercase text-zinc-400 border border-white/15"
          >
            Falsa alarma
          </div>
          <div
            v-else-if="item.gemini_riesgo"
            class="absolute bottom-2 left-2 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase border backdrop-blur-sm"
            :class="getRiskClass(item.gemini_riesgo)"
          >
            Riesgo {{ item.gemini_riesgo }}
          </div>

          <!-- Cantidad si > 1 -->
          <div
            v-if="item.cantidad > 1"
            class="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/75 text-[10px] font-mono font-bold text-teal-300 border border-teal-500/30"
          >
            x{{ item.cantidad }}
          </div>
        </div>

        <div class="p-3 flex flex-col gap-1 flex-1">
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
          <p v-if="item.gemini_resumen" class="text-[11px] text-zinc-400 line-clamp-2 leading-snug">
            {{ item.gemini_resumen }}
          </p>
          <div class="flex items-center justify-between text-[11px] font-mono text-zinc-500 mt-auto pt-1">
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

    <!-- Visor Lightbox Dual (Foto / Reproductor de Video Integrado) -->
    <Teleport to="body">
      <div
        v-if="activeItem"
        class="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-6"
        @click.self="closeLightbox"
      >
        <div class="bg-zinc-950 border border-white/10 rounded-2xl w-[96vw] max-w-7xl overflow-y-auto sm:overflow-hidden shadow-2xl flex flex-col max-h-[94dvh]">
          <!-- Barra superior Lightbox -->
          <div class="px-3 sm:px-4 py-2.5 sm:py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 sm:gap-3 shrink-0">
            <div class="flex items-center gap-2 min-w-0">
              <span class="w-2.5 h-2.5 rounded-full shrink-0" :class="getCategoryDotClass(activeItem.categoria)"></span>
              <h3 class="text-xs sm:text-base font-bold text-white truncate">
                {{ translateLabel(activeItem.clase) }} ({{ Math.round(activeItem.confianza * 100) }}%)
                <span class="text-zinc-400 font-normal">· {{ activeItem.transmision_nombre || `Cámara #${activeItem.transmision_id || '?'}` }}</span>
              </h3>
              <span
                v-if="activeItem.camara_eliminada"
                class="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 shrink-0"
              >
                Eliminada
              </span>
            </div>

            <div class="flex items-center gap-1.5 sm:gap-2 ml-auto">
              <!-- Conmutador Dual Foto | Video (cuando la captura tiene clip DVR asociado) -->
              <div
                v-if="activeItem.grabacion_id"
                class="flex items-center gap-0.5 p-0.5 rounded-xl bg-zinc-900 border border-white/10"
              >
                <button
                  type="button"
                  @click="switchToImageMode"
                  class="px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
                  :class="lightboxMediaMode === 'image'
                    ? 'bg-zinc-700 text-white shadow'
                    : 'text-zinc-400 hover:text-white'"
                >
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span>Foto</span>
                </button>
                <button
                  type="button"
                  @click="switchToVideoMode"
                  class="px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
                  :class="lightboxMediaMode === 'video'
                    ? 'bg-teal-500 text-zinc-950 shadow'
                    : 'text-teal-300 hover:bg-teal-500/15'"
                >
                  <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                  </svg>
                  <span>Video</span>
                  <span class="hidden sm:inline font-mono text-[10px] opacity-85">({{ formatOffsetClock(activeItem.segundo_offset) }})</span>
                </button>
              </div>

              <button
                v-if="lightboxMediaMode === 'image' && activeItem.bboxes && activeItem.bboxes.length > 0"
                type="button"
                @click="toggleLightboxBoxes"
                class="px-2.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold border transition cursor-pointer"
                :class="showLightboxBoxes
                  ? 'bg-teal-500/20 text-teal-300 border-teal-500/40'
                  : 'bg-zinc-900 text-zinc-400 border-white/10 hover:text-white'"
              >
                <span class="hidden sm:inline">{{ showLightboxBoxes ? 'Ocultar contornos' : 'Mostrar contornos' }}</span>
                <span class="sm:hidden">{{ showLightboxBoxes ? 'Cajas ✓' : 'Cajas' }}</span>
              </button>

              <button
                type="button"
                @click="closeLightbox"
                class="w-9 h-9 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center cursor-pointer"
                title="Cerrar (Esc)"
                aria-label="Cerrar visor"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          <!-- Área Multimedia Dual: Foto con Contornos OR Reproductor de Video Integrado -->
          <div class="relative flex-1 bg-black flex flex-col items-center justify-center overflow-hidden min-h-[240px] sm:min-h-[440px]">
            <!-- Flecha Anterior (ubicada por encima de la franja de controles de video) -->
            <button
              v-if="activeIndex > 0"
              type="button"
              @click="prevLightbox"
              class="absolute left-2 sm:left-3 z-20 w-10 h-10 rounded-full bg-black/65 hover:bg-black/90 text-white border border-white/15 flex items-center justify-center cursor-pointer transition-colors"
              :class="lightboxMediaMode === 'video' ? 'top-[40%] -translate-y-1/2' : 'top-1/2 -translate-y-1/2'"
              title="Detección anterior"
              aria-label="Detección anterior"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7" /></svg>
            </button>

            <!-- MODO FOTO -->
            <div
              v-if="lightboxMediaMode === 'image'"
              class="relative w-full h-full flex items-center justify-center"
            >
              <img
                ref="lightboxImg"
                :src="getImageUrl(activeItem.id)"
                alt="Captura de detección"
                @load="drawLightboxBoxes"
                class="w-full h-full max-h-[56vh] sm:max-h-[72vh] object-contain select-none"
              />
              <canvas
                ref="lightboxCanvas"
                class="absolute inset-0 w-full h-full pointer-events-none"
              ></canvas>

              <!-- Botón flotante rápido sobre la captura para reproducir el video ahí mismo -->
              <button
                v-if="activeItem.grabacion_id"
                type="button"
                @click="switchToVideoMode"
                class="absolute bottom-3 left-3 z-20 px-3.5 py-2 rounded-xl bg-black/75 hover:bg-teal-500 text-white hover:text-zinc-950 border border-teal-400/40 backdrop-blur-md text-xs font-bold flex items-center gap-2 shadow-xl transition-all cursor-pointer"
                title="Reproducir video integrado desde 3 segundos antes del evento"
              >
                <svg class="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                </svg>
                <span>Ver video aquí ({{ formatOffsetClock(activeItem.segundo_offset) }})</span>
              </button>
            </div>

            <!-- MODO VIDEO INTEGRADO -->
            <div
              v-else
              class="relative w-full flex-1 flex flex-col items-center justify-center bg-black"
            >
              <div class="relative w-full flex-1 flex items-center justify-center">
                <video
                  ref="lightboxVideoEl"
                  :key="`${activeItem.id}-${videoRetryNonce}`"
                  :src="activeVideoUrl"
                  :poster="getImageUrl(activeItem.id)"
                  controls
                  playsinline
                  preload="metadata"
                  @loadedmetadata="handleLightboxVideoMetadata"
                  @waiting="videoLoading = true"
                  @canplay="videoLoading = false"
                  @seeked="videoLoading = false"
                  @playing="videoLoading = false"
                  @error="handleLightboxVideoError"
                  class="w-full h-full max-h-[50vh] sm:max-h-[66vh] object-contain bg-black"
                ></video>

                <!-- Indicador de carga / buffering sobre el poster -->
                <div
                  v-if="videoLoading && !videoError"
                  class="absolute inset-0 flex items-center justify-center pointer-events-none z-10"
                >
                  <div class="px-4 py-2.5 rounded-2xl bg-black/80 backdrop-blur-md border border-white/15 flex items-center gap-2.5 text-xs font-semibold text-zinc-100 shadow-2xl">
                    <svg class="animate-spin w-4 h-4 text-teal-400 shrink-0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    <span>Cargando clip en {{ formatOffsetClock(getPreRollOffset(activeItem)) }}...</span>
                  </div>
                </div>

                <!-- Estado de error de carga de video -->
                <div
                  v-if="videoError"
                  class="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center gap-3 p-4 text-center z-20"
                >
                  <p class="text-xs sm:text-sm text-red-300 max-w-md font-medium">{{ videoError }}</p>
                  <div class="flex items-center gap-2">
                    <button
                      type="button"
                      @click="retryLightboxVideo"
                      class="px-3.5 py-2 rounded-xl text-xs font-bold bg-teal-500 hover:bg-teal-400 text-zinc-950 transition-colors cursor-pointer"
                    >
                      Reintentar
                    </button>
                    <button
                      type="button"
                      @click="switchToImageMode"
                      class="px-3.5 py-2 rounded-xl text-xs font-bold bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-white/10 transition-colors cursor-pointer"
                    >
                      Volver a la foto
                    </button>
                  </div>
                </div>
              </div>

              <!-- Micro-barra de salto contextual (-5s / Instante exacto / +5s) + enlace secundario a línea de tiempo -->
              <div class="w-full px-3 sm:px-4 py-2 bg-zinc-950/95 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 shrink-0">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    @click="seekVideoRelative(-5)"
                    class="px-2.5 py-1.5 rounded-lg bg-zinc-800/90 hover:bg-zinc-700 text-zinc-200 border border-white/10 text-[11px] font-mono font-bold transition-colors cursor-pointer"
                    title="Retroceder 5 segundos"
                  >
                    −5s
                  </button>
                  <button
                    type="button"
                    @click="seekVideoToExact"
                    class="px-2.5 py-1.5 rounded-lg bg-teal-500/15 hover:bg-teal-500/25 text-teal-300 border border-teal-500/35 text-[11px] font-bold transition-colors cursor-pointer flex items-center gap-1"
                    title="Saltar al segundo exacto de la detección"
                  >
                    <span>Instante exacto</span>
                    <span class="font-mono">({{ formatOffsetClock(activeItem.segundo_offset) }})</span>
                  </button>
                  <button
                    type="button"
                    @click="seekVideoRelative(5)"
                    class="px-2.5 py-1.5 rounded-lg bg-zinc-800/90 hover:bg-zinc-700 text-zinc-200 border border-white/10 text-[11px] font-mono font-bold transition-colors cursor-pointer"
                    title="Avanzar 5 segundos"
                  >
                    +5s
                  </button>
                </div>

                <button
                  type="button"
                  @click="goToRecording(activeItem)"
                  class="px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-teal-300 border border-white/10 text-[11px] font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                  title="Salir de la galería y abrir este clip en la línea de tiempo multipista"
                >
                  <span>Abrir en línea de tiempo</span>
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </button>
              </div>
            </div>

            <!-- Flecha Siguiente -->
            <button
              v-if="activeIndex < items.length - 1"
              type="button"
              @click="nextLightbox"
              class="absolute right-2 sm:right-3 z-20 w-10 h-10 rounded-full bg-black/65 hover:bg-black/90 text-white border border-white/15 flex items-center justify-center cursor-pointer transition-colors"
              :class="lightboxMediaMode === 'video' ? 'top-[40%] -translate-y-1/2' : 'top-1/2 -translate-y-1/2'"
              title="Siguiente detección"
              aria-label="Siguiente detección"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>

          <!-- Panel de Análisis Semántico Gemini (si existe) -->
          <div
            v-if="activeItem.gemini_resumen || activeItem.gemini_detalle || activeItem.gemini_falsa_alarma !== null"
            class="px-3 sm:px-4 py-2.5 border-t border-white/10 bg-indigo-950/30 flex flex-col gap-1.5 shrink-0"
          >
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-[10px] font-bold uppercase tracking-wider text-indigo-300">Análisis Gemini</span>
              <span
                v-if="activeItem.gemini_falsa_alarma === true"
                class="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-zinc-800 text-zinc-300 border border-white/15"
              >
                Falsa Alarma
              </span>
              <span
                v-else-if="activeItem.gemini_riesgo"
                class="px-2 py-0.5 rounded text-[10px] font-bold uppercase border"
                :class="getRiskClass(activeItem.gemini_riesgo)"
              >
                Riesgo {{ activeItem.gemini_riesgo }}
              </span>
              <span v-if="activeItem.gemini_modelo" class="text-[10px] font-mono text-zinc-500">
                {{ activeItem.gemini_modelo }}
              </span>
            </div>
            <p v-if="activeItem.gemini_resumen" class="text-xs font-semibold text-zinc-100 leading-snug">
              {{ activeItem.gemini_resumen }}
            </p>
            <p v-if="activeItem.gemini_detalle" class="text-[11px] text-zinc-300 leading-relaxed">
              {{ activeItem.gemini_detalle }}
            </p>
            <div v-if="activeItem.gemini_etiquetas && activeItem.gemini_etiquetas.length > 0" class="flex flex-wrap gap-1 pt-0.5">
              <span
                v-for="tag in activeItem.gemini_etiquetas"
                :key="tag"
                class="px-2 py-0.5 rounded-full text-[10px] bg-indigo-500/15 text-indigo-200 border border-indigo-400/20"
              >
                #{{ tag }}
              </span>
            </div>
          </div>

          <!-- Pie con metadatos y acciones -->
          <div class="px-3 sm:px-4 py-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 bg-zinc-900/60 shrink-0">
            <div class="flex flex-wrap items-center gap-2 sm:gap-3 text-[11px] sm:text-xs text-zinc-400 font-mono">
              <span>{{ new Date(activeItem.detectado_en).toLocaleString() }}</span>
              <span v-if="activeItem.tamanio_bytes">· {{ formatBytes(activeItem.tamanio_bytes) }}</span>
              <span v-if="activeItem.username && authStore.isAdmin()">· Usuario: {{ activeItem.username }}</span>
              <span
                class="px-2 py-0.5 rounded text-[10px] font-bold"
                :class="activeItem.subido_drive
                  ? 'bg-blue-500/15 text-blue-300 border border-blue-500/30'
                  : 'bg-zinc-800 text-zinc-400 border border-white/10'"
              >
                {{ activeItem.subido_drive ? 'En Google Drive' : 'Solo Local' }}
              </span>
            </div>

            <div class="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <button
                v-if="activeItem.grabacion_id"
                type="button"
                @click="lightboxMediaMode === 'video' ? switchToImageMode() : switchToVideoMode()"
                class="min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5"
                :class="lightboxMediaMode === 'video'
                  ? 'bg-zinc-800 hover:bg-zinc-700 text-white border border-white/15'
                  : 'bg-teal-500 hover:bg-teal-400 text-zinc-950'"
              >
                <template v-if="lightboxMediaMode === 'video'">
                  <span>Ver foto</span>
                </template>
                <template v-else>
                  <span>Ver video ({{ formatOffsetClock(activeItem.segundo_offset) }})</span>
                </template>
              </button>
              <button
                type="button"
                @click="analyzeDeepWithGemini(activeItem)"
                :disabled="analyzingDeep"
                class="min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-500 hover:bg-indigo-400 text-white transition cursor-pointer disabled:opacity-50"
              >
                {{ analyzingDeep ? 'Analizando HD...' : 'Analizar con Gemini' }}
              </button>
              <button
                type="button"
                @click="askChatAboutPhoto(activeItem)"
                class="min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 transition cursor-pointer"
              >
                Chat
              </button>
              <a
                v-if="activeItem.url_drive"
                :href="activeItem.url_drive"
                target="_blank"
                class="min-h-[36px] inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border border-blue-500/30 transition"
              >
                Drive
              </a>
              <a
                :href="getImageUrl(activeItem.id)"
                :download="`deteccion_${activeItem.id}_${activeItem.clase}.jpg`"
                class="min-h-[36px] inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-bold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-white/10 transition"
              >
                Descargar
              </a>
              <button
                type="button"
                @click="deleteItem(activeItem)"
                :disabled="deleting"
                class="min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold bg-red-500/15 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/30 transition cursor-pointer disabled:opacity-50"
              >
                {{ deleting ? 'Eliminando...' : 'Eliminar' }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal Resumen Diario IA -->
      <div
        v-if="summaryModalOpen"
        class="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        @click.self="summaryModalOpen = false"
      >
        <div class="bg-zinc-950 border border-white/10 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
          <div class="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-3 bg-zinc-900/70">
            <div class="flex items-center gap-2.5">
              <span class="w-2.5 h-2.5 rounded-full bg-indigo-400"></span>
              <h3 class="text-sm sm:text-base font-bold text-white">Resumen Diario Inteligente (Gemini)</h3>
            </div>
            <button
              type="button"
              @click="summaryModalOpen = false"
              class="w-8 h-8 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div class="p-5 overflow-y-auto space-y-4">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-xs text-zinc-400 font-semibold">Fecha a resumir:</span>
              <input
                v-model="summaryDate"
                type="date"
                class="bg-zinc-900 border border-white/10 rounded-xl px-3 py-1.5 text-xs font-mono text-zinc-200 focus:outline-none focus:border-indigo-400/50"
              />
              <button
                type="button"
                @click="generateDailySummary"
                :disabled="summaryLoading"
                class="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-500 hover:bg-indigo-400 text-white transition cursor-pointer disabled:opacity-50"
              >
                {{ summaryLoading ? 'Generando...' : 'Generar Resumen' }}
              </button>
            </div>

            <div v-if="summaryError" class="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-300">
              {{ summaryError }}
            </div>

            <div v-if="summaryData" class="space-y-3">
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div class="bg-zinc-900/80 border border-white/5 rounded-xl p-2.5 text-center">
                  <span class="text-[10px] text-zinc-500 uppercase font-bold block">Eventos</span>
                  <span class="text-lg font-mono font-black text-white">{{ summaryData.stats?.relevantes ?? 0 }}</span>
                </div>
                <div class="bg-zinc-900/80 border border-white/5 rounded-xl p-2.5 text-center">
                  <span class="text-[10px] text-zinc-500 uppercase font-bold block">Personas</span>
                  <span class="text-lg font-mono font-black text-teal-300">{{ summaryData.stats?.byCat?.persona ?? 0 }}</span>
                </div>
                <div class="bg-zinc-900/80 border border-white/5 rounded-xl p-2.5 text-center">
                  <span class="text-[10px] text-zinc-500 uppercase font-bold block">Riesgo Alto/Crít.</span>
                  <span class="text-lg font-mono font-black text-orange-400">
                    {{ (summaryData.stats?.byRiesgo?.alto ?? 0) + (summaryData.stats?.byRiesgo?.critico ?? 0) }}
                  </span>
                </div>
                <div class="bg-zinc-900/80 border border-white/5 rounded-xl p-2.5 text-center">
                  <span class="text-[10px] text-zinc-500 uppercase font-bold block">Falsas Alarmas</span>
                  <span class="text-lg font-mono font-black text-zinc-400">{{ summaryData.stats?.falsasAlarmas ?? 0 }}</span>
                </div>
              </div>

              <div
                class="bg-zinc-900/70 border border-indigo-400/20 rounded-2xl p-4 text-xs sm:text-sm text-zinc-200 leading-relaxed"
                v-html="renderSafeMarkdown(summaryData.resumen)"
              ></div>

              <div class="flex items-center justify-between text-[11px] font-mono text-zinc-500">
                <span v-if="summaryData.modelo">Modelo: {{ summaryData.modelo }} · Costo: S/ {{ Number(summaryData.costo_pen || 0).toFixed(4) }}</span>
                <span v-else>Sin llamadas a la API</span>
                <button
                  type="button"
                  @click="summaryModalOpen = false; openChatDrawer(null)"
                  class="px-3 py-1 rounded-lg text-xs font-sans font-bold bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 cursor-pointer"
                >
                  Hacer preguntas en el Chat IA
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Panel lateral Chat IA de Seguridad -->
    <GeminiChatDrawer
      :open="chatOpen"
      :fecha-contexto="filters.hasta || filters.desde || summaryDate"
      :attached-detection="chatAttachment"
      @close="chatOpen = false"
      @clear-attachment="chatAttachment = null"
      @open-detection="openDetectionById"
      @usage-updated="(u) => (geminiUsage = u)"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { http } from '../api/http'
import { useAuthStore } from '../stores/auth.store'
import GeminiChatDrawer from '../components/GeminiChatDrawer.vue'
import { renderSafeMarkdown } from '../utils/safeMarkdown'

const route = useRoute()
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
  riesgo: '',
  q: '',
  ocultarFalsas: false,
})

// Estado de integración Gemini (cuota, análisis profundo, resumen diario y chat)
const geminiUsage = ref(null)
const analyzingDeep = ref(false)
const summaryModalOpen = ref(false)
const summaryDate = ref(
  `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`,
)
const summaryLoading = ref(false)
const summaryError = ref('')
const summaryData = ref(null)
const chatOpen = ref(false)
const chatAttachment = ref(null)

const activeIndex = ref(-1)
const showLightboxBoxes = ref(true)
const lightboxImg = ref(null)
const lightboxCanvas = ref(null)
const mobileFiltersOpen = ref(false)

// Estado del reproductor de video integrado dentro del Lightbox
const PREROLL_SECONDS = 3
const lightboxMediaMode = ref('image') // 'image' | 'video'
const lightboxVideoEl = ref(null)
const videoLoading = ref(false)
const videoError = ref('')
const videoRetryNonce = ref(0)

const activeItem = computed(() => (activeIndex.value >= 0 ? items.value[activeIndex.value] || null : null))

const activeFiltersCount = computed(() => {
  let count = 0
  if (filters.value.categoria) count++
  if (filters.value.transmisionId) count++
  if (filters.value.userId) count++
  if (filters.value.desde || filters.value.hasta) count++
  if (filters.value.riesgo) count++
  if (filters.value.ocultarFalsas) count++
  return count
})

const getPreRollOffset = (item) => {
  return Math.max(0, (Number(item?.segundo_offset) || 0) - PREROLL_SECONDS)
}

const activeVideoUrl = computed(() => {
  const item = activeItem.value
  if (!item || !item.grabacion_id) return ''
  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000'
  const retryPart = videoRetryNonce.value > 0 ? `&_r=${videoRetryNonce.value}` : ''
  return `${backendUrl}/api/grabaciones/stream/${item.grabacion_id}?token=${authStore.token}${retryPart}`
})

const cleanupLightboxVideo = () => {
  const el = lightboxVideoEl.value
  if (el) {
    try {
      el.pause()
      el.removeAttribute('src')
      el.load()
    } catch {}
  }
  videoLoading.value = false
  videoError.value = ''
}

const switchToVideoMode = () => {
  if (!activeItem.value?.grabacion_id) return
  videoError.value = ''
  videoLoading.value = true
  lightboxMediaMode.value = 'video'
}

const switchToImageMode = () => {
  cleanupLightboxVideo()
  lightboxMediaMode.value = 'image'
  nextTick(() => drawLightboxBoxes())
}

const handleLightboxVideoMetadata = () => {
  const el = lightboxVideoEl.value
  const item = activeItem.value
  if (!el || !item) return
  const target = getPreRollOffset(item)
  try {
    if (Number.isFinite(el.duration) && el.duration > 0) {
      el.currentTime = Math.min(target, Math.max(0, el.duration - 0.5))
    } else {
      el.currentTime = target
    }
    el.play().catch(() => {
      videoLoading.value = false
    })
  } catch {
    videoLoading.value = false
  }
}

const handleLightboxVideoError = () => {
  videoLoading.value = false
  videoError.value = 'No se pudo cargar el clip de video. Es posible que haya sido eliminado o falló la conexión.'
}

const retryLightboxVideo = () => {
  videoError.value = ''
  videoLoading.value = true
  videoRetryNonce.value++
}

const seekVideoRelative = (deltaSec) => {
  const el = lightboxVideoEl.value
  if (!el) return
  const maxDur = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : Infinity
  el.currentTime = Math.max(0, Math.min(maxDur, (el.currentTime || 0) + deltaSec))
  el.play().catch(() => {})
}

const seekVideoToExact = () => {
  const el = lightboxVideoEl.value
  const item = activeItem.value
  if (!el || !item) return
  const target = Math.max(0, Number(item.segundo_offset) || 0)
  const maxDur = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : Infinity
  el.currentTime = Math.min(target, maxDur)
  el.play().catch(() => {})
}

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

const getRiskClass = (riesgo) => {
  if (riesgo === 'critico') return 'bg-red-500/20 text-red-300 border-red-500/40'
  if (riesgo === 'alto') return 'bg-orange-500/20 text-orange-300 border-orange-500/40'
  if (riesgo === 'medio') return 'bg-amber-500/20 text-amber-300 border-amber-500/40'
  return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
}

const fetchGeminiUsage = async () => {
  try {
    const res = await http.get('/gemini/uso')
    geminiUsage.value = res.data
  } catch {}
}

const analyzeDeepWithGemini = async (item) => {
  if (!item || analyzingDeep.value) return
  analyzingDeep.value = true
  try {
    const res = await http.post(`/gemini/analizar/${item.id}`)
    const data = res.data
    item.gemini_estado = data.gemini_estado
    item.gemini_falsa_alarma = data.gemini_falsa_alarma
    item.gemini_riesgo = data.gemini_riesgo
    item.gemini_resumen = data.gemini_resumen
    item.gemini_detalle = data.gemini_detalle
    item.gemini_etiquetas = data.gemini_etiquetas || []
    item.gemini_modelo = data.gemini_modelo
    fetchGeminiUsage()
  } catch (err) {
    alert(err.response?.data?.message || 'No se pudo analizar la imagen con Gemini')
  } finally {
    analyzingDeep.value = false
  }
}

const openSummaryModal = () => {
  summaryError.value = ''
  if (filters.value.hasta) summaryDate.value = filters.value.hasta
  else if (filters.value.desde) summaryDate.value = filters.value.desde
  summaryModalOpen.value = true
  generateDailySummary()
}

const generateDailySummary = async () => {
  summaryLoading.value = true
  summaryError.value = ''
  try {
    const res = await http.post('/gemini/resumen-diario', null, {
      params: { fecha: summaryDate.value },
    })
    summaryData.value = res.data
    fetchGeminiUsage()
  } catch (err) {
    summaryError.value = err.response?.data?.message || 'Error generando el resumen diario'
  } finally {
    summaryLoading.value = false
  }
}

const openChatDrawer = (det) => {
  chatAttachment.value = det || null
  chatOpen.value = true
}

const askChatAboutPhoto = (item) => {
  closeLightbox()
  openChatDrawer(item)
}

const openDetectionById = (detId) => {
  const idx = items.value.findIndex((i) => Number(i.id) === Number(detId))
  if (idx >= 0) {
    chatOpen.value = false
    openLightbox(idx)
  } else {
    window.open(getImageUrl(detId), '_blank')
  }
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
    if (filters.value.riesgo) params.riesgo = filters.value.riesgo
    if (filters.value.q && filters.value.q.trim()) params.q = filters.value.q.trim()
    if (filters.value.ocultarFalsas) params.ocultarFalsas = 'true'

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
  cleanupLightboxVideo()
  lightboxMediaMode.value = 'image'
  activeIndex.value = idx
  nextTick(() => drawLightboxBoxes())
}

const closeLightbox = () => {
  cleanupLightboxVideo()
  lightboxMediaMode.value = 'image'
  activeIndex.value = -1
}

const prevLightbox = () => {
  if (activeIndex.value > 0) {
    cleanupLightboxVideo()
    lightboxMediaMode.value = 'image'
    activeIndex.value--
  }
}

const nextLightbox = () => {
  if (activeIndex.value < items.value.length - 1) {
    cleanupLightboxVideo()
    lightboxMediaMode.value = 'image'
    activeIndex.value++
  }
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
    cleanupLightboxVideo()
    lightboxMediaMode.value = 'image'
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
  if (e.key === 'Escape') {
    closeLightbox()
    return
  }
  const tag = e.target?.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'VIDEO') return
  if (e.key === 'ArrowLeft') prevLightbox()
  else if (e.key === 'ArrowRight') nextLightbox()
}

watch(activeItem, () => {
  nextTick(() => {
    if (lightboxMediaMode.value === 'image') {
      drawLightboxBoxes()
    }
  })
})

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
  window.addEventListener('resize', drawLightboxBoxes)
  // Soportar drill-down desde /metricas (fechas, cámara, categoría o etiqueta)
  if (typeof route.query.desde === 'string') filters.value.desde = route.query.desde
  if (typeof route.query.hasta === 'string') filters.value.hasta = route.query.hasta
  if (typeof route.query.transmisionId === 'string') filters.value.transmisionId = route.query.transmisionId
  if (typeof route.query.categoria === 'string') filters.value.categoria = route.query.categoria
  if (typeof route.query.q === 'string') filters.value.q = route.query.q
  fetchGallery()
  fetchGeminiUsage()
})

onUnmounted(() => {
  cleanupLightboxVideo()
  window.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('resize', drawLightboxBoxes)
})
</script>
