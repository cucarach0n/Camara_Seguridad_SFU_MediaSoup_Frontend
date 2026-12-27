<template>
  <div class="w-full h-52 relative flex items-center justify-center">
    <template v-if="totalRisk > 0">
      <Doughnut :data="chartData" :options="chartOptions" />
      <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-6">
        <span class="text-2xl font-mono font-black text-white leading-none">{{ totalRisk }}</span>
        <span class="text-[10px] uppercase tracking-wider text-zinc-400 font-bold mt-1">Evaluados</span>
      </div>
    </template>
    <p v-else class="text-xs text-zinc-500 text-center px-4">
      Sin eventos con clasificación de riesgo Gemini en este período.
    </p>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Doughnut } from 'vue-chartjs'
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'

ChartJS.register(ArcElement, Tooltip, Legend)

const props = defineProps({
  distribution: {
    type: Object,
    default: () => ({ bajo: 0, medio: 0, alto: 0, critico: 0 }),
  },
})

const totalRisk = computed(() => {
  const d = props.distribution || {}
  return (d.bajo || 0) + (d.medio || 0) + (d.alto || 0) + (d.critico || 0)
})

const chartData = computed(() => {
  const d = props.distribution || {}
  return {
    labels: ['Bajo', 'Medio', 'Alto', 'Crítico'],
    datasets: [
      {
        data: [d.bajo || 0, d.medio || 0, d.alto || 0, d.critico || 0],
        backgroundColor: ['#10b981', '#f59e0b', '#f97316', '#ef4444'],
        borderColor: '#09090b',
        borderWidth: 2,
        hoverOffset: 6,
      },
    ],
  }
})

const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  cutout: '68%',
  plugins: {
    legend: {
      position: 'bottom',
      labels: {
        color: '#a1a1aa',
        boxWidth: 10,
        boxHeight: 10,
        padding: 12,
        font: { size: 11, weight: '600' },
      },
    },
    tooltip: {
      backgroundColor: 'rgba(9, 9, 11, 0.94)',
      titleColor: '#f4f4f5',
      bodyColor: '#d4d4d8',
      borderColor: 'rgba(255, 255, 255, 0.14)',
      borderWidth: 1,
      padding: 10,
      cornerRadius: 10,
      callbacks: {
        label: (ctx) => {
          const val = Number(ctx.raw || 0)
          const pct = totalRisk.value > 0 ? Math.round((val / totalRisk.value) * 100) : 0
          return ` ${ctx.label}: ${val} (${pct}%)`
        },
      },
    },
  },
}))
</script>
