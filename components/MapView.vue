<template>
    <div>
        <div 
            ref="mapContainer" 
            :style="{ height: height, width: '100%' }"
            class="rounded border bg-gray-100 overflow-hidden"
        >
            <div v-if="!mapReady" class="h-full flex items-center justify-center">
                <div class="text-center">
                    <i class="pi pi-spin pi-spinner text-2xl text-gray-500 mb-2"></i>
                    <p class="text-gray-600 text-sm">Carregando mapa...</p>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'

const props = defineProps({
    latitude: {
        type: Number,
        default: -23.5505
    },
    longitude: {
        type: Number,
        default: -46.6333
    },
    zoom: {
        type: Number,
        default: 13
    },
    height: {
        type: String,
        default: '300px'
    },
    markers: {
        type: Array,
        default: () => []
    }
})

const mapContainer = ref(null)
let map = null
const leafletMarkers = ref([])
const mapReady = ref(false)

let L = null

onMounted(async () => {
    if (process.client) {
        try {
            console.log('🗺️ Inicializando MapView...')
            
            const leafletModule = await import('leaflet')
            L = leafletModule.default
            console.log('✅ Leaflet importado com sucesso')

            await import('leaflet/dist/leaflet.css')
            console.log('✅ CSS do Leaflet carregado')

            delete L.Icon.Default.prototype._getIconUrl
            L.Icon.Default.mergeOptions({
                iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
                iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
                shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
            })

            await nextTick()
            
            initMap()
        } catch (error) {
            console.error('❌ Erro ao inicializar mapa:', error)
            mapReady.value = false
        }
    }
})

const initMap = () => {
    if (!L || !mapContainer.value) {
        console.log('❌ Leaflet ou container não disponível')
        return
    }

    try {
        console.log('🗺️ Criando mapa...')
        
        map = L.map(mapContainer.value).setView([props.latitude, props.longitude], props.zoom)
        console.log(`✅ Mapa criado nas coordenadas ${props.latitude}, ${props.longitude}`)

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '© OpenStreetMap contributors'
        }).addTo(map)
        console.log('✅ Tiles adicionados ao mapa')

        mapReady.value = true
        console.log('✅ Mapa está pronto!')

        updateMarkers()
        
        setTimeout(() => {
            if (map) {
                map.invalidateSize()
                console.log('🔄 Tamanho do mapa recalculado')
            }
        }, 500)
        
        window.addEventListener('resize', () => {
            if (map) {
                setTimeout(() => map.invalidateSize(), 100)
            }
        })
        
    } catch (error) {
        console.error('❌ Erro ao criar mapa:', error)
        mapReady.value = false
    }
}

const updateMarkers = () => {
    if (!L || !map) {
        console.log('⚠️ Mapa não está pronto para marcadores')
        return
    }

    leafletMarkers.value.forEach(marker => {
        map.removeLayer(marker)
    })
    leafletMarkers.value = []

    console.log(`🎯 Adicionando ${props.markers.length} marcadores`)

    props.markers.forEach((markerData, index) => {
        if (markerData.lat && markerData.lng) {
            const marker = L.marker([markerData.lat, markerData.lng])
                .addTo(map)

            if (markerData.popup) {
                marker.bindPopup(markerData.popup)
            }

            leafletMarkers.value.push(marker)
            console.log(`✅ Marcador ${index + 1} adicionado em ${markerData.lat}, ${markerData.lng}`)
        }
    })

    if (leafletMarkers.value.length > 0) {
        try {
            const group = new L.featureGroup(leafletMarkers.value)
            map.fitBounds(group.getBounds().pad(0.1))
            console.log('🎯 Vista ajustada para mostrar todos os marcadores')
        } catch (error) {
            console.log('⚠️ Não foi possível ajustar vista:', error)
        }
    }
}

watch(() => props.markers, () => {
    updateMarkers()
}, { deep: true })

watch([() => props.latitude, () => props.longitude], () => {
    if (map) {
        map.setView([props.latitude, props.longitude], props.zoom)
    }
})

onBeforeUnmount(() => {
    if (map) {
        map.remove()
        map = null
    }
})
</script>

<style scoped>
:deep(.leaflet-container) {
    z-index: 1;
}
</style>