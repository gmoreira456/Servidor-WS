<template>
    <div class="p-6">
        <h1 class="text-3xl font-bold text-gray-800 mb-6">
            Painel de Monitoramento
        </h1>

        <!-- Status do Canal de Monitoramento -->
        <div class="bg-white rounded-lg shadow-md p-4 mb-6">
            <h2 class="text-xl font-semibold mb-3">Canal de Monitoramento</h2>
            <div class="flex items-center gap-3">
                <div 
                    class="w-3 h-3 rounded-full"
                    :class="{
                        'bg-green-500': connectionStatus === 'connected',
                        'bg-yellow-500': connectionStatus === 'connecting', 
                        'bg-red-500': connectionStatus === 'error' || connectionStatus === 'disconnected'
                    }"
                ></div>
                <span class="font-medium capitalize">{{ connectionStatus }}</span>
                <span class="text-sm text-gray-500 ml-2">Canal: monitoring</span>
            </div>
            
            <div v-if="connectionStatus === 'connected'" class="text-green-600 text-sm mt-2">
                ✅ Aguardando dados de monitoramento...
            </div>
            
            <div v-if="error" class="text-red-600 text-sm mt-2">
                ❌ {{ error }}
            </div>
        </div>

        <!-- Estatísticas -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div class="bg-white rounded-lg shadow-md p-4">
                <h3 class="font-semibold text-gray-700">Alertas Recebidos</h3>
                <p class="text-2xl font-bold text-blue-600">{{ alertHistory.length }}</p>
            </div>
            <div class="bg-white rounded-lg shadow-md p-4">
                <h3 class="font-semibold text-gray-700">Último Alerta</h3>
                <p class="text-sm text-gray-600">
                    {{ lastAlertTime || 'Nenhum ainda' }}
                </p>
            </div>
            <div class="bg-white rounded-lg shadow-md p-4">
                <h3 class="font-semibold text-gray-700">Status</h3>
                <p class="text-sm font-medium"
                   :class="connectionStatus === 'connected' ? 'text-green-600' : 'text-red-600'">
                    {{ connectionStatus === 'connected' ? 'Monitorando' : 'Offline' }}
                </p>
            </div>
        </div>

        <!-- Histórico de Alertas -->
        <div class="bg-white rounded-lg shadow-md p-4">
            <h2 class="text-xl font-semibold mb-3">Histórico de Alertas</h2>
            
            <div v-if="alertHistory.length === 0" class="text-gray-500 text-center py-8">
                Nenhum alerta recebido ainda...
            </div>
            
            <div v-else class="space-y-2">
                <div 
                    v-for="alert in alertHistory.slice().reverse()" 
                    :key="alert.id"
                    class="border rounded-lg p-3 hover:bg-gray-50 cursor-pointer transition-colors"
                    @click="openAlertDetails(alert)"
                >
                    <div class="flex justify-between items-start">
                        <div>
                            <h4 class="font-medium">{{ alert.title || 'Alerta de Sistema' }}</h4>
                            <p class="text-sm text-gray-600">{{ alert.description || alert.message }}</p>
                        </div>
                        <div class="text-right">
                            <span class="text-xs text-gray-400">
                                {{ formatTime(alert.timestamp) }}
                            </span>
                            <div class="mt-1">
                                <Button 
                                    size="small" 
                                    severity="info"
                                    label="Detalhes"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Dialog de Notificação de Alerta -->
        <Dialog 
            v-model:visible="showAlertPopup" 
            modal 
            :closable="false"
            header="🚨 Novo Alerta Recebido"
            style="width: 400px"
        >
            <div class="text-center py-4">
                <i class="pi pi-exclamation-triangle text-4xl text-red-500 mb-3"></i>
                <p class="mb-4">Um novo alerta foi recebido pelo sistema!</p>
                <div class="flex gap-3 justify-center">
                    <Button 
                        label="Abrir Detalhes" 
                        severity="danger"
                        @click="openCurrentAlert"
                    />
                    <Button 
                        label="Ignorar" 
                        severity="secondary" 
                        outlined
                        @click="dismissAlert"
                    />
                </div>
            </div>
        </Dialog>

        <!-- Dialog de Detalhes do Alerta -->
        <Dialog 
            v-model:visible="showAlertDetails" 
            modal 
            header="📊 Detalhes do Alerta"
            style="width: 95%; max-width: 1400px; height: 90vh;"
        >
            <div v-if="selectedAlert" class="h-full flex flex-col">
                <div class="grid grid-cols-2 grid-rows-2 gap-4 h-full">
                    
                    <div class="bg-white border rounded-lg p-4 overflow-y-auto">
                        <h3 class="text-lg font-semibold mb-3 text-blue-600">📋 Informações do Alerta</h3>
                        <div class="space-y-3">
                            <div>
                                <label class="block text-sm font-medium text-gray-700">Título:</label>
                                <p class="font-medium">{{ selectedAlert.title || 'Alerta de Sistema' }}</p>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700">Timestamp:</label>
                                <p class="text-sm">{{ formatTime(selectedAlert.timestamp) }}</p>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700">Descrição:</label>
                                <p class="text-sm">{{ selectedAlert.description || selectedAlert.message }}</p>
                            </div>
                            
                            <div v-if="hasCoordinates(selectedAlert)" class="mt-4 p-3 bg-blue-50 rounded">
                                <h4 class="font-medium text-sm text-blue-800 mb-2">🌍 Coordenadas</h4>
                                <div class="grid grid-cols-2 gap-2 text-xs">
                                    <div>
                                        <span class="font-medium">Latitude:</span>
                                        <p class="font-mono">{{ getCoordinates(selectedAlert).lat }}</p>
                                    </div>
                                    <div>
                                        <span class="font-medium">Longitude:</span>
                                        <p class="font-mono">{{ getCoordinates(selectedAlert).lng }}</p>
                                    </div>
                                </div>
                            </div>

                            <div v-if="selectedAlert.locations && selectedAlert.locations.length > 1" 
                                 class="mt-3 p-3 bg-green-50 rounded border">
                                <p class="text-sm text-green-700">
                                    <i class="pi pi-info-circle mr-1"></i>
                                    {{ selectedAlert.locations.length }} localizações detectadas
                                </p>
                            </div>
                        </div>
                    </div>

                    <div class="bg-white border rounded-lg p-4 overflow-hidden">
                        <h3 class="text-lg font-semibold mb-3 text-green-600">🗺️ Localização</h3>
                        <div v-if="hasCoordinates(selectedAlert)" class="h-full max-h-[300px]">
                            <ClientOnly>
                                <template #default>
                                    <MapView
                                        :latitude="getMapCenter(selectedAlert).lat"
                                        :longitude="getMapCenter(selectedAlert).lng"
                                        :zoom="getMapZoom(selectedAlert)"
                                        height="250px"
                                        :markers="getMapMarkers(selectedAlert)"
                                    />
                                </template>
                                <template #fallback>
                                    <div class="h-[250px] bg-gray-100 rounded border flex items-center justify-center">
                                        <div class="text-center">
                                            <i class="pi pi-spin pi-spinner text-3xl text-gray-400 mb-2"></i>
                                            <p class="text-gray-600">Carregando mapa...</p>
                                        </div>
                                    </div>
                                </template>
                            </ClientOnly>
                        </div>
                        <div v-else class="h-[250px] bg-gray-100 rounded border flex items-center justify-center">
                            <div class="text-center">
                                <i class="pi pi-map text-4xl text-gray-400 mb-2"></i>
                                <p class="text-gray-600">Nenhuma coordenada disponível</p>
                            </div>
                        </div>
                    </div>

                    <div class="bg-white border rounded-lg p-4 overflow-y-auto">
                        <h3 class="text-lg font-semibold mb-3 text-purple-600">📊 Dados dos Sensores</h3>
                        <div v-if="selectedAlert.data && selectedAlert.data.length">
                            <DataTable 
                                :value="selectedAlert.data" 
                                tableStyle="min-width: 100%"
                                stripedRows
                                size="small"
                                :scrollable="true"
                                scrollHeight="350px"
                            >
                                <Column 
                                    v-for="(value, key) in getTableColumns(selectedAlert.data[0])"
                                    :key="key"
                                    :field="key" 
                                    :header="formatColumnHeader(key)"
                                    sortable
                                />
                            </DataTable>
                        </div>
                        <div v-else class="h-full flex items-center justify-center text-gray-500">
                            <div class="text-center">
                                <i class="pi pi-table text-4xl text-gray-400 mb-2"></i>
                                <p>Nenhum dado de sensor disponível</p>
                            </div>
                        </div>
                    </div>

                    <div class="bg-white border rounded-lg p-4 overflow-y-auto">
                        <h3 class="text-lg font-semibold mb-3 text-orange-600">🚛 Veículo</h3>
                        <div class="h-full flex items-center justify-center">
                            <div class="text-center">
                                <div class="bg-orange-50 border-2 border-dashed border-orange-200 rounded-lg p-8 w-full h-full flex flex-col items-center justify-center">
                                    <div class="text-6xl mb-4">🚛</div>
                                    <p class="text-orange-700 font-medium">Caminhão #001</p>
                                    <p class="text-sm text-orange-600 mt-2">Placa: ABC-1234</p>
                                    <p class="text-sm text-orange-600">Status: Em Movimento</p>
                                    <p class="text-sm text-orange-600">Motorista: João Silva</p>                                    
                                </div>
                            </div>
                        </div>
                    </div>
                    
                </div>

                <!-- <details class="mt-4 border-t pt-4">
                    <summary class="cursor-pointer font-medium text-gray-700 text-sm">
                        🔍 Dados Raw (JSON) - Debug
                    </summary>
                    <pre class="mt-2 p-3 bg-gray-100 rounded text-xs overflow-auto max-h-32">{{ JSON.stringify(selectedAlert, null, 2) }}</pre>
                </details> -->
            </div>
        </Dialog>
    </div>
</template>

<script setup>
const connectionStatus = ref('disconnected')
const error = ref(null)
const ws = ref(null)
const alertHistory = ref([])
const showAlertPopup = ref(false)
const showAlertDetails = ref(false)
const selectedAlert = ref(null)
const pendingAlert = ref(null)

// Computed para último alerta
const lastAlertTime = computed(() => {
    if (alertHistory.value.length === 0) return null
    const lastAlert = alertHistory.value[alertHistory.value.length - 1]
    return formatTime(lastAlert.timestamp)
})

// Conectar ao canal de monitoramento
const connectToMonitoringChannel = () => {
    if (ws.value?.readyState === WebSocket.OPEN) return

    try {
        connectionStatus.value = 'connecting'
        error.value = null
        
        ws.value = new WebSocket('ws://localhost:8080')

        ws.value.onopen = () => {
            connectionStatus.value = 'connected'
            console.log('✅ Conectado ao canal de monitoramento')
            
            // Registrar no canal de monitoramento
            ws.value.send(JSON.stringify({
                type: 'join_channel',
                channel: 'monitoring',
                clientId: 'monitoring_panel_' + Math.random().toString(36).substr(2, 9)
            }))
        }

        ws.value.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data)
                console.log('📨 Dados recebidos no canal de monitoramento:', data)
                
                // Processar apenas alertas
                if (data.type === 'alert' || data.type === 'monitoring_alert') {
                    console.log('🚨 Alerta detectado! Processando...', data)
                    handleNewAlert(data)
                } else if (data.type === 'channel_joined') {
                    console.log('✅ Confirmação: entrou no canal', data.channel)
                } else if (data.type === 'welcome') {
                    console.log('👋 Mensagem de boas-vindas recebida')
                } else {
                    console.log('ℹ️ Tipo de mensagem não processada:', data.type)
                }
            } catch (err) {
                console.error('❌ Erro ao processar dados:', err)
            }
        }

        ws.value.onclose = (event) => {
            connectionStatus.value = 'disconnected'
            console.log('❌ Canal de monitoramento desconectado')
            
            // Reconectar automaticamente
            if (event.code !== 1000) {
                setTimeout(() => {
                    console.log('🔄 Reconectando ao canal de monitoramento...')
                    connectToMonitoringChannel()
                }, 5000)
            }
        }

        ws.value.onerror = () => {
            connectionStatus.value = 'error'
            error.value = 'Erro na conexão com canal de monitoramento'
        }

    } catch (err) {
        connectionStatus.value = 'error'
        error.value = err.message
    }
}

// Processar novo alerta
const handleNewAlert = (alertData) => {
    console.log('🚨 HandleNewAlert chamado com:', alertData)
    
    const alert = {
        id: Date.now() + Math.random(),
        timestamp: alertData.timestamp || new Date().toISOString(),
        title: alertData.title,
        description: alertData.description || alertData.message,
        message: alertData.message,
        data: alertData.data || alertData.tableData || [],
        coordinates: alertData.coordinates || alertData.location,
        rawData: alertData
    }
    
    console.log('📝 Alerta processado:', alert)
    
    // Adicionar ao histórico
    alertHistory.value.push(alert)
    console.log('📚 Histórico atualizado. Total de alertas:', alertHistory.value.length)
    
    // Mostrar popup de notificação
    pendingAlert.value = alert
    showAlertPopup.value = true
    console.log('🔔 Popup de alerta exibido!')
    
    // Reproduzir som de notificação (se disponível)
    try {
        const audio = new Audio('/notification.mp3')
        audio.play().catch(() => console.log('Som de notificação não disponível'))
    } catch {
        console.log('Som de notificação não disponível')
    }
}

// Abrir alerta atual do popup
const openCurrentAlert = () => {
    showAlertPopup.value = false
    if (pendingAlert.value) {
        openAlertDetails(pendingAlert.value)
        pendingAlert.value = null
    }
}

// Ignorar alerta
const dismissAlert = () => {
    showAlertPopup.value = false
    pendingAlert.value = null
}

// Abrir detalhes do alerta
const openAlertDetails = (alert) => {
    selectedAlert.value = alert
    showAlertDetails.value = true
}

// Utilitários
const formatTime = (timestamp) => {
    if (!timestamp) return ''
    return new Date(timestamp).toLocaleString('pt-BR')
}

const formatColumnHeader = (key) => {
    return key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')
}

const getTableColumns = (firstRow) => {
    return firstRow || {}
}

const hasCoordinates = (alert) => {
    const coords = getCoordinates(alert)
    return coords.lat && coords.lng
}

const getCoordinates = (alert) => {
    const coords = alert?.coordinates || alert?.rawData?.coordinates || {}
    return {
        lat: coords.lat || coords.latitude || null,
        lng: coords.lng || coords.longitude || null
    }
}

// Desconectar ao sair da página
const disconnect = () => {
    if (ws.value) {
        ws.value.close(1000, 'Saindo da página')
        ws.value = null
    }
    connectionStatus.value = 'disconnected'
}

// Lifecycle hooks
onMounted(() => {
    connectToMonitoringChannel()
})

onBeforeUnmount(() => {
    disconnect()
})

// Configuração da página
useSeoMeta({
    title: 'Painel de Monitoramento - Base Transsat',
    description: 'Painel para monitoramento de alertas em tempo real via WebSocket'
})
</script>

<style lang="scss" scoped>
.notification-enter-active,
.notification-leave-active {
    transition: all 0.3s ease;
}

.notification-enter-from,
.notification-leave-to {
    opacity: 0;
    transform: translateY(-20px);
}
</style>