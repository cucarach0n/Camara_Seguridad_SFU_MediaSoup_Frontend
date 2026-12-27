<template>
  <div class="flex flex-col gap-3">
    <!-- Detalle interactivo (actualizado por tap en móvil o hover en escritorio) -->
    <div class="flex flex-wrap items-center justify-between gap-2 text-xs min-h-[26px]">
      <div v-if="activeCell" class="flex items-center gap-2 text-zinc-200">
        <span class="px-2 py-0.5 rounded-md bg-teal-500/15 text-teal-300 border border-teal-500/30 font-bold">
          {{ activeCell.dayLabel }} · {{ activeCell.label }}
        </span>
        <span class="font-mono">
          <strong class="text-white">{{ activeCell.total }}</strong> eventos
          <span class="text-zinc-400">(prom. {{ activeCell.avg }}/día)</span>
        </span>
      </div>
      <div v-else class="text-zinc-500 text-[11px]">
        Toca o pasa el cursor sobre una celda para inspeccionar la franja horaria.
      </div>

      <!-- Leyenda cromática -->
      <div class="flex items-center gap-1.5 text-[10px] text-zinc-400 ml-auto">
        <span>Menor</span>
        <span class="w-3.5 h-3.5 rounded bg-zinc-900 border border-white/10"></span>
        <span class="w-3.5 h-3.5 rounded bg-teal-900/80"></span>
        <span class="w-3.5 h-3.5 rounded bg-teal-500/80"></span>
        <span class="w-3.5 h-3.5 rounded bg-amber-400/90"></span>
        <span class="w-3.5 h-3.5 rounded bg-rose-500/95"></span>
        <span>Pico</span>
      </div>
    </div>

    <!-- Matriz 7x24 con scroll horizontal suave en móvil y columna de días sticky -->
    <div class="overflow-x-auto custom-scrollbar pb-1">
      <div class="min-w-[640px] flex flex-col gap-1">
        <!-- Cabecera de horas -->
        <div class="grid grid-cols-[44px_repeat(24,minmax(0,1fr))] gap-1 items-center">
          <div class="sticky left-0 z-10 bg-zinc-950/95 text-[9px] font-bold text-zinc-500 text-center">Día</div>
          <div
            v-for="h in 24"
            :key="'h-' + h"
            class="text-center text-[9px] font-mono text-zinc-500"
          >
            {{ (h - 1) % 2 === 0 ? String(h - 1).padStart(2, '0') : '' }}
          </div>
        </div>

        <!-- Filas por día (Lun..Dom) -->
        <div
          v-for="row in rows"
          :key="row.dayIdx"
          class="grid grid-cols-[44px_repeat(24,minmax(0,1fr))] gap-1 items-center"
        >
          <div class="sticky left-0 z-10 bg-zinc-950/95 py-1 text-[11px] font-bold text-zinc-300 pr-1.5 text-right">
            {{ row.dayLabel }}
          </div>
          <button
            v-for="cell in row.cells"
            :key="`${row.dayIdx}-${cell.hour}`"
            type="button"
            @mouseenter="setActive(row.dayLabel, cell)"
            @click="setActive(row.dayLabel, cell)"
            class="h-6 sm:h-7 rounded-[5px] border transition-transform cursor-pointer flex items-center justify-center text-[9px] font-mono font-bold"
            :class="[
              getCellColorClass(cell.total),
              activeCell && activeCell.dayLabel === row.dayLabel && activeCell.hour === cell.hour
                ? 'ring-2 ring-white scale-110 z-10'
                : 'border-white/5 hover:border-white/30',
            ]"
            :title="`${row.dayLabel} ${cell.label}: ${cell.total} eventos (prom. ${cell.avg})`"
          >
            <span v-if="cell.total > 0 && cell.total >= max * 0.65" class="text-zinc-950/85 hidden sm:inline">
              {{ cell.total }}
            </span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  rows: { type: Array, default: () => [] },
  max: { type: Number, default: 0 },
})

const activeCell = ref(null)

const setActive = (dayLabel, cell) => {
  activeCell.value = { dayLabel, ...cell }
}

const getCellColorClass = (total) => {
  if (!total || props.max <= 0) return 'bg-zinc-900/80 text-zinc-600'
  const ratio = total / props.max
  if (ratio < 0.2) return 'bg-teal-950/90 text-teal-200'
  if (ratio < 0.45) return 'bg-teal-700/80 text-white'
  if (ratio < 0.7) return 'bg-teal-400/85 text-zinc-950'
  if (ratio < 0.88) return 'bg-amber-400/90 text-zinc-950'
  return 'bg-rose-500/95 text-white'
}
</script>
