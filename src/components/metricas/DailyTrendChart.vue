<template>
  <div class="w-full h-64 sm:h-72 relative">
    <Bar :data="chartData" :options="chartOptions" />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Bar } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  LineController,
  PointElement,
  Tooltip,
  Legend,
} from 'chart.js'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  LineController,
  PointElement,
  Tooltip,
  Legend,
)

const props = defineProps({
  dailyTrend: { type: Array, default: () => [] },
})

const emit = defineEmits(['select-date'])

const formatShortDate = (dateStr) => {
  if (!dateStr) return ''
  const [, m, d] = dateStr.split('-')
  return `${d}/${m}`
}

const chartData = computed(() => {
  const list = props.dailyTrend || []
  return {
    labels: list.map((d) => formatShortDate(d.date)),
    datasets: [
      {
        type: 'line',
        label: 'Media móvil 7d',
        data: list.map((d) => d.ma7),
        borderColor: '#38bdf8',
        backgroundColor: '#38bdf8',
        borderWidth: 2,
        tension: 0.35,
        pointRadius: 0,
        pointHoverRadius: 4,
        order: 0,
      },
      {
        label: 'Personas',
        data: list.map((d) => d.persona),
        backgroundColor: 'rgba(20, 184, 166, 0.85)',
        borderRadius: 3,
        stack: 'cats',
        order: 1,
      },
      {
        label: 'Vehículos',
        data: list.map((d) => d.vehiculo),
        backgroundColor: 'rgba(168, 85, 247, 0.85)',
        borderRadius: 3,
        stack: 'cats',
        order: 1,
      },
      {
        label: 'Animales',
        data: list.map((d) => d.animal),
        backgroundColor: 'rgba(245, 158, 11, 0.85)',
        borderRadius: 3,
        stack: 'cats',
        order: 1,
      },
      {
        label: 'Otros',
        data: list.map((d) => d.otro),
        backgroundColor: 'rgba(113, 113, 122, 0.75)',
        borderRadius: 3,
        stack: 'cats',
        order: 1,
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
  onClick: (_event, elements) => {
    if (!elements || elements.length === 0) return
    const idx = elements[0].index
    const item = props.dailyTrend?.[idx]
    if (item?.date) {
      emit('select-date', item.date)
    }
  },
  plugins: {
    legend: {
      position: 'top',
      align: 'end',
      labels: {
        color: '#a1a1aa',
        boxWidth: 10,
        boxHeight: 10,
        padding: 10,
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
        title: (items) => {
          const idx = items[0]?.dataIndex ?? 0
          const item = props.dailyTrend?.[idx]
          return item ? `${item.date} · Total: ${item.total}` : ''
        },
        afterBody: () => '\nClic para ver capturas de este día en Galería',
      },
    },
  },
  scales: {
    x: {
      stacked: true,
      grid: { display: false },
      ticks: {
        color: '#71717a',
        font: { size: 10, family: 'ui-monospace, monospace' },
        maxRotation: 0,
        autoSkip: true,
        maxTicksLimit: 10,
      },
    },
    y: {
      stacked: true,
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
