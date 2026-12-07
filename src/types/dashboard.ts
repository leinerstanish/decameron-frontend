export interface DashboardSummary {
  totalHotels: number
  totalCities: number
  totalCapacity: number
  configuredRooms: number
  remainingRooms: number
  completeHotels: number
  incompleteHotelsCount: number
  configurationPercentage: number
  roomDistribution: { id: number; name: string; total: number }[]
  hotelsByCity: { cityId: number; city: string; department: string; total: number }[]
  incompleteHotels: {
    id: number
    name: string
    city: string
    roomCapacity: number
    configuredRooms: number
    remainingRooms: number
    percentage: number
  }[]
}
