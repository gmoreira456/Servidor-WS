export default defineNuxtPlugin(() => {
  // Plugin apenas para garantir que o Leaflet seja carregado no lado do cliente
  if (process.client) {
    console.log('🗺️ Plugin de mapa carregado no cliente')
  }
})