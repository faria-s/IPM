<template>
  <div class="w-full h-full rounded-2xl overflow-hidden relative">
    <l-map
      ref="mapRef"
      :zoom="zoom"
      :center="center"
      :options="{ scrollWheelZoom: true, dragging: true }"
      class="w-full h-full"
      @ready="onMapReady"
    >
      <l-tile-layer url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" />
    </l-map>

    <div
      v-if="mode === 'both'"
      class="absolute top-4 right-4 bg-white/90 backdrop-blur p-3 rounded-xl shadow-lg z-[1000] border border-gray-100"
    >
      <h3 class="font-bold text-gray-600 text-xs mb-3">Camadas do Mapa</h3>

      <label class="flex items-center space-x-2 cursor-pointer mb-2">
        <input
          type="radio"
          :checked="activeLayer === 'noLicense'"
          @change="setActiveLayer('noLicense')"
          name="heatmap-layer"
          class="w-4 h-4 text-red-600 focus:ring-2 focus:ring-red-500"
        />
        <span class="flex items-center space-x-2">
          <span class="w-3 h-3 rounded-full bg-[#E31A1C]"></span>
          <span class="text-xs text-gray-700">Sem Licença ({{ noLicenseCount }})</span>
        </span>
      </label>

      <label class="flex items-center space-x-2 cursor-pointer">
        <input
          type="radio"
          :checked="activeLayer === 'entireHome'"
          @change="setActiveLayer('entireHome')"
          name="heatmap-layer"
          class="w-4 h-4 text-blue-600 focus:ring-2 focus:ring-blue-500"
        />
        <span class="flex items-center space-x-2">
          <span class="w-3 h-3 rounded-full bg-[#1f78b4]"></span>
          <span class="text-xs text-gray-700">Alojamento Local ({{ entireHomeCount }})</span>
        </span>
      </label>

      <div class="text-xs text-gray-500 pt-2 mt-2 border-t border-gray-200">
        Total: {{ listings?.length || 0 }} alojamentos
      </div>
    </div>

    <div
      v-if="shouldShowNoLicenseLegend"
      class="absolute bottom-5 left-5 bg-white/90 backdrop-blur p-3 rounded-xl shadow-lg text-xs z-[1000] border border-gray-100"
    >
      <div class="font-bold text-gray-600 mb-2">Densidade - Sem Licença</div>
      <div class="flex items-center gap-2 mb-1">
        <span class="w-4 h-4 rounded bg-[#800026]"></span>
        <span class="text-gray-700">Muito Alta</span>
      </div>
      <div class="flex items-center gap-2 mb-1">
        <span class="w-4 h-4 rounded bg-[#E31A1C]"></span>
        <span class="text-gray-700">Alta</span>
      </div>
      <div class="flex items-center gap-2 mb-1">
        <span class="w-4 h-4 rounded bg-[#FD8D3C]"></span>
        <span class="text-gray-700">Média</span>
      </div>
      <div class="flex items-center gap-2 mb-1">
        <span class="w-4 h-4 rounded bg-[#FEB24C]"></span>
        <span class="text-gray-700">Baixa</span>
      </div>
      <div class="flex items-center gap-2">
        <span class="w-4 h-4 rounded bg-[#FFEDA0]"></span>
        <span class="text-gray-700">Muito Baixa</span>
      </div>
    </div>

    <div
      v-if="shouldShowEntireHomeLegend"
      class="absolute bottom-5 left-5 bg-white/90 backdrop-blur p-3 rounded-xl shadow-lg text-xs z-[1000] border border-gray-100"
    >
      <div class="font-bold text-gray-600 mb-2">Densidade - Casa Inteira</div>
      <div class="flex items-center gap-2 mb-1">
        <span class="w-4 h-4 rounded bg-[#08519c]"></span>
        <span class="text-gray-700">Muito Alta</span>
      </div>
      <div class="flex items-center gap-2 mb-1">
        <span class="w-4 h-4 rounded bg-[#3182bd]"></span>
        <span class="text-gray-700">Alta</span>
      </div>
      <div class="flex items-center gap-2 mb-1">
        <span class="w-4 h-4 rounded bg-[#6baed6]"></span>
        <span class="text-gray-700">Média</span>
      </div>
      <div class="flex items-center gap-2 mb-1">
        <span class="w-4 h-4 rounded bg-[#9ecae1]"></span>
        <span class="text-gray-700">Baixa</span>
      </div>
      <div class="flex items-center gap-2">
        <span class="w-4 h-4 rounded bg-[#c6dbef]"></span>
        <span class="text-gray-700">Muito Baixa</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed, onMounted } from 'vue'
import { LMap, LTileLayer } from '@vue-leaflet/vue-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import 'leaflet.heat'

interface Listing {
  id: number | string
  latitude: number
  longitude: number
  license: string | null
  room_type: string
}

const props = withDefaults(
  defineProps<{
    listings: Listing[]
    centerCoords?: [number, number]
    zoomLevel?: number
    mode?: 'both' | 'noLicense' | 'entireHome'
    activeNeighbourhood?: string
    activeYear?: string
  }>(),
  {
    mode: 'both',
    activeNeighbourhood: 'Todas',
    activeYear: 'Todas',
  },
)

const hasActiveFilters = computed(() => {
  return (
    (props.activeNeighbourhood && props.activeNeighbourhood !== 'Todas') ||
    (props.activeYear && props.activeYear !== 'Todas')
  )
})

const mapRef = ref<InstanceType<typeof LMap> | null>(null)
const zoom = ref(props.zoomLevel || 12)
const center = ref<[number, number]>(props.centerCoords || [38.7223, -9.1393])
const mapReady = ref(false)

const activeLayer = ref<'noLicense' | 'entireHome'>('noLicense')

let heatLayerNoLicense: L.HeatLayer | null = null
let heatLayerEntireHome: L.HeatLayer | null = null

const noLicenseCount = computed(
  () =>
    props.listings?.filter((l) => !l.license || l.license === '' || l.license === 'null').length ||
    0,
)

const entireHomeCount = computed(
  () => props.listings?.filter((l) => l.room_type === 'Entire home/apt').length || 0,
)

const shouldShowNoLicenseLegend = computed(() => {
  if (props.mode === 'noLicense') return noLicenseCount.value > 0
  if (props.mode === 'both') return activeLayer.value === 'noLicense' && noLicenseCount.value > 0
  return false
})

const shouldShowEntireHomeLegend = computed(() => {
  if (props.mode === 'entireHome') return entireHomeCount.value > 0
  if (props.mode === 'both') return activeLayer.value === 'entireHome' && entireHomeCount.value > 0
  return false
})

function onMapReady() {
  mapReady.value = true
  console.log('Map is ready, mode:', props.mode)
  updateHeatmapLayers()
}

function setActiveLayer(layer: 'noLicense' | 'entireHome') {
  activeLayer.value = layer
  updateHeatmapLayers()
}

function updateHeatmapLayers() {
  const mapInstance = mapRef.value?.leafletObject || mapRef.value?.mapObject

  if (!mapInstance || !mapReady.value) {
    console.log('Map not ready yet')
    return
  }

  if (!props.listings || props.listings.length === 0) {
    console.log('No listings provided')
    return
  }

  if (heatLayerNoLicense) {
    mapInstance.removeLayer(heatLayerNoLicense)
    heatLayerNoLicense = null
  }
  if (heatLayerEntireHome) {
    mapInstance.removeLayer(heatLayerEntireHome)
    heatLayerEntireHome = null
  }

  const showNoLicense =
    props.mode === 'noLicense' || (props.mode === 'both' && activeLayer.value === 'noLicense')
  const showEntireHome =
    props.mode === 'entireHome' || (props.mode === 'both' && activeLayer.value === 'entireHome')

  if (showNoLicense) {
    const pointsNoLicense = props.listings
      .filter((l) => {
        const hasNoLicense = !l.license || l.license === '' || l.license === 'null'
        const hasValidCoords =
          l.latitude && l.longitude && !isNaN(l.latitude) && !isNaN(l.longitude)
        return hasNoLicense && hasValidCoords
      })
      .map((l) => [l.latitude, l.longitude, 0.8] as [number, number, number])

    if (pointsNoLicense.length > 0) {
      heatLayerNoLicense = (L as any)
        .heatLayer(pointsNoLicense, {
          radius: 25,
          blur: 20,
          maxZoom: 17,
          max: 1.0,
          gradient: {
            0.0: 'rgba(255, 237, 160, 0)',
            0.2: 'rgba(255, 237, 160, 0.6)',
            0.4: 'rgba(254, 178, 76, 0.7)',
            0.6: 'rgba(253, 141, 60, 0.8)',
            0.8: 'rgba(227, 26, 28, 0.9)',
            1.0: 'rgba(128, 0, 38, 1)',
          },
        })
        .addTo(mapInstance)
      console.log('Added no license heat layer with', pointsNoLicense.length, 'points')
    }
  }

  if (showEntireHome) {
    const pointsEntireHome = props.listings
      .filter((l) => {
        const isEntireHome = l.room_type === 'Entire home/apt'
        const hasValidCoords =
          l.latitude && l.longitude && !isNaN(l.latitude) && !isNaN(l.longitude)
        return isEntireHome && hasValidCoords
      })
      .map((l) => [l.latitude, l.longitude, 0.6] as [number, number, number])

    if (pointsEntireHome.length > 0) {
      heatLayerEntireHome = (L as any)
        .heatLayer(pointsEntireHome, {
          radius: 25,
          blur: 20,
          maxZoom: 17,
          max: 1.0,
          gradient: {
            0.0: 'rgba(198, 219, 239, 0)',
            0.2: 'rgba(198, 219, 239, 0.6)',
            0.4: 'rgba(158, 202, 225, 0.7)',
            0.6: 'rgba(107, 174, 214, 0.8)',
            0.8: 'rgba(49, 130, 189, 0.9)',
            1.0: 'rgba(8, 81, 156, 1)',
          },
        })
        .addTo(mapInstance)
      console.log('Added entire home heat layer with', pointsEntireHome.length, 'points')
    }
  }
}

watch(
  () => props.listings,
  (newListings) => {
    console.log('Listings changed:', newListings?.length)
    if (mapReady.value) {
      updateHeatmapLayers()
    }
  },
  { deep: true },
)

watch(
  () => props.centerCoords,
  (newCoords) => {
    if (newCoords && newCoords.length === 2) {
      center.value = newCoords
      const mapInstance = mapRef.value?.leafletObject || mapRef.value?.mapObject
      if (mapInstance) {
        mapInstance.setView(newCoords, zoom.value)
      }
    }
  },
)

watch(
  () => props.mode,
  () => {
    if (mapReady.value) {
      updateHeatmapLayers()
    }
  },
)

onMounted(() => {
  console.log('Component mounted with', props.listings?.length || 0, 'listings')
})
</script>

<style scoped>
.l-map {
  min-height: 400px;
}
</style>
