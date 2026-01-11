<template>
  <div class="relative bg-white rounded-2xl shadow-lg p-6 flex flex-col h-full max-h-[600px]">
    <div class="flex justify-between items-center border-b pb-2">
      <h3 class="text-xl font-semibold text-light-gray">
        {{ title ?? 'Estabelecimentos' }}
      </h3>

      <button @click="show = true">
        <img src="@/assets/infoIcon.svg" class="h-5 cursor-pointer" />
      </button>
    </div>

    <div v-if="loading" class="flex-1 flex items-center justify-center text-light-gray">
      A carregar...
    </div>

    <div v-else class="flex-1 overflow-y-auto mt-4 scrollbar-thin">
      <table class="w-full text-sm text-left text-gray-600">
        <thead class="top-0 bg-white z-10 text-xs text-gray-500 uppercase border-b">
          <tr>
            <th class="py-3 font-semibold">Propriedade</th>
            <th class="py-3 text-right font-semibold">Preço Médio (€)</th>
            <th class="py-3 text-right font-semibold">Lotação (%)</th>
          </tr>
        </thead>

        <tbody class="divide-y divide-gray-100">
          <tr v-for="item in alTableData" :key="item.id" class="hover:bg-gray-50 transition-colors">
            <td class="py-3 max-w-[180px]">
              <div class="truncate cursor-pointer" :title="item.name ? item.name : undefined">
                {{ item.name }}
              </div>
            </td>
            <td class="py-3 text-right font-medium">
              {{ (Number(item.price) * 0.01).toFixed(2) }}
            </td>
            <td class="py-3 text-right">
              <span :class="item.occupancy > 80 ? 'text-green-500 font-bold' : 'text-gray-500'">
                {{ item.occupancy }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="show" class="absolute inset-0 bg-white rounded-2xl z-20 p-8">
      <div class="flex justify-between">
        <h3 class="text-xl font-semibold text-light-gray">
          {{ title ?? 'Estabelecimentos' }}
        </h3>
        <button class="text-xl text-light-gray cursor-pointer" @click="show = false">
          <svg class="w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>
      <p class="text-lg text-light-gray mt-10">
        {{
          description ??
          'Tabela comparativa de estabelecimentos com preço médio e nível de ocupação.'
        }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

interface TableItem {
  id: number | string
  name: string
  price: number | string
  occupancy: number
}

const show = ref(false)

defineProps<{
  title?: string
  description?: string
  loading?: boolean
  alTableData: TableItem[]
}>()
</script>
