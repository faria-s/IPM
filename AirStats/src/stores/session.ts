import { defineStore } from 'pinia'

export const useSessionStorage = defineStore('session', {
  state: () => ({
    selected_city: '',
    selected_neighbourhood: 'Todas',
    selected_year: 'Todas',
    selected_property: 'Todas',
  }),
  actions: {
    setCity(city: string) {
      this.selected_city = city
    },
    setNeighbourhood(neighbourhood: string) {
      this.selected_neighbourhood = neighbourhood
    },
    setYear(year: string) {
      this.selected_year = year
    },
    setProperty(property: string) {
      this.selected_property = property
    },
    exitHome() {
      this.selected_city = ''
      this.selected_neighbourhood = 'Todas'
      this.selected_year = 'Todas'
      this.selected_property = 'Todas'
    },
  },
  getters: {
    getSelectedCity(): string {
      return this.selected_city
    },
  },
  persist: true,
})
