<template>
  <div class="w-full h-64 sm:h-72 relative">
    <Line :data="chartData" :options="chartOptions" />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Line } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
)

const props = defineProps({
  hourlyForecast: { type: Array, default: () => [] },
  peakHour: { type: Number, default: null },
})

const catLabels = {
  persona: 'Personas',
  vehiculo: 'Vehículos',
  animal: 'Animales',
  otro: 'Otros',
}

const chartData = computed(() => {
  const list = props.hourlyForecast || []
  const labels = list.map((p) => `${String(p.hour).padStart(2, '0')}h`)
  const expected = list.map((p) => p.expected)
  const high = list.map((p) => p.high)
  const low = list.map((p) => p.low)
  const baseline = list.map((p) => p.baseline)

  return {
    labels,
    datasets: [
      {
        label: 'Banda superior',
        data: high,
        borderColor: 'transparent',
        backgroundColor: 'transparent',
        pointRadius: 0,
        pointHoverRadius: 0,
        tension: 0.35,
        fill: false,
      },
      {
        label: 'Rango esperado',
        data: low,
        borderColor: 'transparent',
        backgroundColor: 'rgba(20, 184, 166, 0.16)',
        pointRadius: 0,
        pointHoverRadius: 0,
        tension: 0.35,
        fill: '-1',
      },
      {
        label: 'Pronóstico mañana',
        data: expected,
        borderColor: '#14b8a6',
        backgroundColor: 'rgba(20, 184, 166, 0.25)',
        borderWidth: 2.5,
        tension: 0.35,
        pointRadius: list.map((p) => (props.peakHour !== null && p.hour === props.peakHour ? 5.5 : 2)),
        pointHoverRadius: 6,
        pointBackgroundColor: list.map((p) =>
          props.peakHour !== null && p.hour === props.peakHour ? '#f43f5e' : '#2dd4bf',
        ),
        pointBorderColor: '#09090b',
        pointBorderWidth: 1.5,
        fill: false,
      },
      {
        label: 'Línea base histórica',
        data: baseline,
        borderColor: 'rgba(161, 161, 170, 0.65)',
        borderDash: [5, 4],
        borderWidth: 1.5,
        tension: 0.35,
        pointRadius: 0,
        pointHoverRadius: 4,
        fill: false,
      },
    ],
  }
})

const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  interaction: {
    mode: 'index',
    intersect: false,
  },
  plugins: {
    legend: {
      position: 'top',
      align: 'end',
      labels: {
        color: '#a1a1aa',
        boxWidth: 12,
        boxHeight: 12,
        padding: 12,
        font: { size: 11, weight: '600' },
        filter: (item) => item.text !== 'Banda superior',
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
      filter: (ctx) => ctx.datasetIndex === 2 || ctx.datasetIndex === 3,
      callbacks: {
        title: (items) => {
          const idx = items[0]?.dataIndex ?? 0
          const h = String(idx).padStart(2, '0')
          const next = String((idx + 1) % 24).padStart(2, '0')
          return `Franja ${h}:00 – ${next}:00`
        },
        label: (ctx) => {
          const pt = props.hourlyForecast?.[ctx.dataIndex]
          if (!pt) return ''
          if (ctx.datasetIndex === 2) {
            return ` Pronóstico: ${pt.expected} eventos (rango ${pt.low}–${pt.high})`
          }
          return ` Promedio histórico: ${pt.baseline} eventos`
        },
        afterBody: (items) => {
          const idx = items[0]?.dataIndex
          const pt = idx != null ? props.hourlyForecast?.[idx] : null
          if (pt?.dominantCategory) {
            return `\nCategoría principal: ${catLabels[pt.dominantCategory] || pt.dominantCategory}`
          }
          return ''
        },
      },
    },
  },
  scales: {
    x: {
      grid: { color: 'rgba(255, 255, 255, 0.04)' },
      ticks: {
        color: '#71717a',
        font: { size: 10, family: 'ui-monospace, monospace' },
        maxRotation: 0,
        autoSkip: true,
        maxTicksLimit: 12,
      },
    },
    y: {
      beginAtZero: true,
      grid: { color: 'rgba(255, 255, 255, 0.05)' },
      ticks: {
        color: '#71717a',
        font: { size: 10, family: 'ui-monospace, monospace' },
        precision: 0,
      },
    },
  },
}))
</script>
