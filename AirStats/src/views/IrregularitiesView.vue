<template>
  <div class="bg-off-white h-screen w-full flex flex-col">
    <AppNavbar />

    <div class="grid grid-cols-[1fr_5fr] h-full gap-8 px-8 py-8">
      <div>
        <AppSideBarIrregularities :filters="sidebarFilters" />
      </div>

      <div>
        <div v-if="currentView === 'Gerais'" class="grid grid-cols-[3fr_1fr] gap-6 h-full">
          <div class="bg-white p-2 rounded-2xl shadow-lg border border-gray-100 relative h-full">
            <AppMapHeat
              :listings="heatmapListings"
              :center-coords="mapCenter"
              mode="both"
              :active-neighbourhood="session.selected_neighbourhood || 'Todas'"
              :active-year="session.selected_year || 'Todas'"
            />
            <div
              v-if="loading"
              class="absolute inset-0 bg-white/60 z-10 flex items-center justify-center"
            >
              <span class="text-pink font-bold animate-pulse">A carregar...</span>
            </div>
          </div>

          <div class="flex flex-col h-full min-h-0 justify-between">
            <div class="flex flex-col gap-4">
              <AppDataContainer
                v-for="(stat, index) in generalStats"
                :key="index"
                :name="stat.label"
                :data="stat.value"
                :description="stat.description"
              />
            </div>
            <AppExportButton />
          </div>
        </div>

        <div v-else class="grid grid-rows-[1fr_5fr] h-full gap-6">
          <div class="flex flex-row-2 justify-between gap-4">
            <div class="bg-white rounded-2xl p-8 shadow-md flex flex-col gap-2 w-full">
              <h2 class="text-3xl font-bold text-dark-gray">{{ currentView }}</h2>
              <p class="text-light-gray text-md leading-relaxed">{{ viewDescription }}</p>
            </div>
            <div class="flex flex-row gap-2">
              <div class="w-65" v-for="stat in headerStats" :key="stat.label">
                <AppDataContainer
                  :name="stat.label"
                  :data="stat.value"
                  :description="stat.description"
                />
              </div>
            </div>
          </div>

          <div>
            <div v-if="currentView === 'Licenças'" class="grid grid-cols-[5fr_3fr] gap-6 h-full">
              <div
                class="bg-white p-2 rounded-2xl shadow-lg border border-gray-100 relative h-full"
              >
                <AppMapHeat
                  :listings="heatmapListings"
                  :center-coords="mapCenter"
                  mode="noLicense"
                  :active-neighbourhood="session.selected_neighbourhood || 'Todas'"
                  :active-year="session.selected_year || 'Todas'"
                />
                <div
                  v-if="loading"
                  class="absolute inset-0 bg-white/60 z-10 flex items-center justify-center"
                >
                  <span class="text-pink font-bold animate-pulse">A carregar...</span>
                </div>
              </div>
              <div class="flex flex-col gap-2 justify-between h-full">
                <AppChartLicenses :loading="loading" :licenseStats="licenseStats" />
                <AppExportButton />
              </div>
            </div>

            <div
              v-else-if="currentView === 'Alojamento Local'"
              class="grid grid-cols-[5fr_3fr] gap-6 h-full"
            >
              <div
                class="bg-white p-2 rounded-2xl shadow-lg border border-gray-100 relative h-full"
              >
                <AppMapHeat
                  :listings="heatmapListings"
                  :center-coords="mapCenter"
                  mode="entireHome"
                  :active-neighbourhood="session.selected_neighbourhood || 'Todas'"
                  :active-year="session.selected_year || 'Todas'"
                />
                <div
                  v-if="loading"
                  class="absolute inset-0 bg-white/60 z-10 flex items-center justify-center"
                >
                  <span class="text-pink font-bold animate-pulse">A carregar...</span>
                </div>
              </div>
              <div class="flex flex-col gap-2 justify-between h-full">
                <AppOcupationAL :alTableData="alTableData" />
                <AppExportButton />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'
import AppNavbar from '@/components/AppNavbar.vue'
import AppSideBarIrregularities from '@/components/AppSideBarIrregularities.vue'
import AppExportButton from '@/components/AppExportButton.vue'
import AppDataContainer from '@/components/AppDataContainer.vue'
import AppOcupationAL from '@/components/AppOcupationAL.vue'
import AppChartLicenses from '@/components/AppChartLicenses.vue'
import AppMapHeat from '@/components/AppMapHeat.vue'
import { useSessionStorage } from '@/stores/session'
import * as api from '@/api'
import type { Listing } from '@/types'

ChartJS.register(ArcElement, Tooltip, Legend)
const session = useSessionStorage()

const sidebarFilters = [
  'cidade',
  'zona',
  'ano',
  {
    id: 'estatisticos',
    title: 'Estatísticas',
    type: 'checkbox',
    options: [
      { label: 'Gerais', color: 'pink' },
      { label: 'Licenças', color: 'pink' },
      { label: 'Alojamento Local', color: 'pink' },
    ],
  },
]

const currentView = computed(() => session.currentView || 'Gerais')
const loading = ref(false)
const mapCenter = ref<[number, number]>([38.7223, -9.1393])
const heatmapListings = ref<Listing[]>([])

const irregularityStats = ref({
  excessiveOccupancy: 0,
  priceAnomalies: 0,
  noLicense: 0,
  multipleListings: 0,
})
const licenseStats = ref({ withLicense: 0, withoutLicense: 0, exempt: 0 })
const alTableData = ref<any[]>([])
const alStats = ref({ count: 0, avgPrice: 0 })

async function loadHeatmapData() {
  const city = session.selected_city || 'Lisboa'
  console.log('🗺️ Loading heatmap data for:', {
    city,
    neighbourhood: session.selected_neighbourhood || 'Todas',
    year: session.selected_year || 'Todas',
  })

  try {
    const listings = await api.getListingsForHeatmap(city)
    console.log('✅ Loaded filtered listings:', listings.length)
    heatmapListings.value = listings
  } catch (error) {
    console.error('❌ Error loading heatmap data:', error)
    heatmapListings.value = []
  }
}

async function fetchData() {
  loading.value = true
  try {
    const city = session.selected_city || 'Lisboa'
    mapCenter.value = await api.getCityCenterCoordinates(city)

    await loadHeatmapData()

    if (currentView.value === 'Gerais') {
      irregularityStats.value = await api.getIrregularityStats()
    } else if (currentView.value === 'Licenças') {
      licenseStats.value = await api.getLicenseStats()
    } else if (currentView.value === 'Alojamento Local') {
      alTableData.value = await api.getTopListingsData()
      const dashboardStats = await api.getDashboardStats()
      if (dashboardStats) {
        alStats.value = {
          count: dashboardStats.totalReservations,
          avgPrice: dashboardStats.averagePrice,
        }
      }
    }
  } catch (error) {
    console.error('❌ Error fetching dashboard data:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  session.setView('Gerais')
})

watch(
  () => [
    session.selected_city,
    session.selected_neighbourhood,
    session.selected_year,
    currentView.value,
  ],
  () => {
    console.log('🔄 Filters changed, reloading data...')
    fetchData()
  },
  { immediate: true },
)

const viewDescription = computed(() =>
  currentView.value === 'Licenças'
    ? 'Análise detalhada do cumprimento legal dos anúncios.'
    : 'Lista dos estabelecimentos com maior faturação e ocupação.',
)

const generalStats = computed(() => [
  {
    value: irregularityStats.value.excessiveOccupancy,
    label: 'Ocupação Excessiva',
    description: 'Número de reservas com ocupação superior a 300 dias.',
  },
  {
    value: irregularityStats.value.priceAnomalies,
    label: 'Preços Anómalos',
    description: 'Alojamentos com preço por noite significativamente acima da média.',
  },
  {
    value: irregularityStats.value.noLicense,
    label: 'Sem Licença',
    description: 'Alojamentos listados que não apresentam número de licença válido.',
  },
  {
    value: irregularityStats.value.multipleListings,
    label: 'Múltiplos Alojamentos',
    description: 'Anfitriões que gerem um elevado número de propriedades em simultâneo.',
  },
])

const headerStats = computed(() => {
  if (currentView.value === 'Licenças') {
    const total =
      licenseStats.value.withLicense +
        licenseStats.value.withoutLicense +
        licenseStats.value.exempt || 1
    return [
      {
        value: Math.round((licenseStats.value.withoutLicense / total) * 100),
        label: 'Sem Licença (%)',
        description: 'Percentagem de alojamentos sem licença registada.',
      },
      {
        value: Math.round((licenseStats.value.withLicense / total) * 100),
        label: 'Com Licença (%)',
        description: 'Percentagem de alojamentos com licença válida.',
      },
    ]
  }
  return [
    {
      value: alStats.value.count,
      label: 'Estabelecimentos',
      description: 'Total de alojamentos locais registados na seleção atual.',
    },
    {
      value: alStats.value.avgPrice,
      label: 'Preço Médio (€)',
      description: 'Preço médio por noite de todos os alojamentos listados.',
    },
  ]
})
</script>
