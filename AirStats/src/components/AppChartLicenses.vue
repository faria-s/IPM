<template>
  <div class="relative bg-white rounded-2xl shadow-lg p-8 w-full h-full">
    <!-- Header -->
    <div class="flex items-center relative justify-between mb-6">
      <h2 class="text-xl font-semibold text-light-gray">Licenciamentos</h2>

      <button @click="show = true" class="absolute top-2 right-2 cursor-pointer">
        <img src="@/assets/infoIcon.svg" alt="Info" class="h-5" />
      </button>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="text-center text-light-gray py-10">A carregar...</div>

    <!-- Content -->
    <div v-else class="flex flex-col md:flex-row items-center gap-10">
      <!-- Chart -->
      <div class="w-64 h-64">
        <Doughnut :data="chartData" :options="chartOptions" />
      </div>

      <!-- Legend -->
      <div class="flex-1 space-y-3">
        <div v-for="item in legendItems" :key="item.label" class="flex items-center gap-3">
          <div
            class="w-3 h-3 rounded-full flex-shrink-0"
            :style="{ backgroundColor: item.color }"
          />

          <div class="flex-1">
            <div class="text-sm text-dark-gray">
              {{ item.label }}
            </div>
            <div class="text-xs text-dark-gray">
              {{ item.value }}
              ({{ total ? ((item.value / total) * 100).toFixed(1) : 0 }}%)
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Info Overlay -->
    <div
      v-if="show"
      class="absolute inset-0 bg-white bg-opacity-90 flex items-center justify-center rounded-xl z-10 p-8"
    >
      <div class="relative w-full h-full flex flex-col gap-6">
        <div class="flex items-center justify-between">
          <h2 class="text-xl font-semibold text-light-gray">Licenciamentos</h2>

          <button
            class="absolute top-2 right-2 cursor-pointer text-light-gray"
            @click="show = false"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <p class="text-lg text-light-gray">
          Distribuição dos estabelecimentos conforme o estado do licenciamento.
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Doughnut } from 'vue-chartjs'
import type { ChartData, ChartOptions } from 'chart.js'

const show = ref(false)

const props = defineProps<{
  loading: boolean
  licenseStats: {
    withLicense: number
    withoutLicense: number
    exempt: number
  }
}>()

const legendItems = computed(() => [
  {
    label: 'C/ Licença',
    value: props.licenseStats.withLicense,
    color: '#4ade80',
  },
  {
    label: 'S/ Licença',
    value: props.licenseStats.withoutLicense,
    color: '#f87171',
  },
  {
    label: 'Isento',
    value: props.licenseStats.exempt,
    color: '#60a5fa',
  },
])

const total = computed(() => legendItems.value.reduce((sum, i) => sum + i.value, 0))

const chartData = computed<ChartData<'doughnut'>>(() => ({
  labels: legendItems.value.map((i) => i.label),
  datasets: [
    {
      data: legendItems.value.map((i) => i.value),
      backgroundColor: legendItems.value.map((i) => i.color),
      borderWidth: 0,
    },
  ],
}))

const chartOptions: ChartOptions<'doughnut'> = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: '65%',
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        label(context) {
          const value = context.parsed
          const percentage = total.value ? ((value / total.value) * 100).toFixed(1) : 0
          return `${context.label}: ${value} (${percentage}%)`
        },
      },
    },
  },
}
</script>
