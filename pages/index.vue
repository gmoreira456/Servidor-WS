<template>
    <div class="p-6">
        <h1 class="text-3xl font-bold text-gray-800 mb-6">
            WebSocket Demo
        </h1>

        <!-- Status de Conexão -->
        <div class="bg-white rounded-lg shadow-md p-4 mb-6">
            <h2 class="text-xl font-semibold mb-3">Status da Conexão</h2>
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
                
                <Button 
                    v-if="connectionStatus === 'disconnected'" 
                    @click="connect"
                    label="Conectar"
                    size="small"
                    severity="success"
                />
                
                <Button 
                    v-if="connectionStatus === 'connected'" 
                    @click="disconnect"
                    label="Desconectar"
                    size="small"
                    severity="danger"
                />
            </div>

            <div v-if="error" class="text-red-600 text-sm mt-2">
                ❌ {{ error }}
            </div>
        </div>

        <!-- Envio de Mensagens -->
        <div class="bg-white rounded-lg shadow-md p-4 mb-6">
            <h2 class="text-xl font-semibold mb-3">Enviar Mensagem</h2>
            <div class="flex gap-3">
                <InputText 
                    v-model="newMessage"
                    placeholder="Digite sua mensagem..."
                    @keyup.enter="sendTestMessage"
                    class="flex-1"
                />
                <Button 
                    @click="sendTestMessage"
                    label="Enviar"
                    :disabled="connectionStatus !== 'connected' || !newMessage.trim()"
                />
            </div>
        </div>

        <!-- Lista de Mensagens -->
        <div class="bg-white rounded-lg shadow-md p-4">
            <div class="flex justify-between items-center mb-3">
                <h2 class="text-xl font-semibold">Mensagens Recebidas</h2>
                <Button 
                    @click="clearMessages"
                    label="Limpar"
                    size="small"
                    severity="secondary"
                    v-if="messages.length > 0"
                />
            </div>

            <div v-if="messages.length === 0" class="text-gray-500 text-center py-8">
                Nenhuma mensagem ainda...
            </div>

            <div v-else class="space-y-3 max-h-96 overflow-y-auto">
                <div 
                    v-for="message in messages" 
                    :key="message.id"
                    class="border-l-4 pl-4 py-2"
                    :class="{
                        'border-blue-500 bg-blue-50': message.type === 'welcome',
                        'border-green-500 bg-green-50': message.type === 'broadcast',
                        'border-gray-500 bg-gray-50': !message.type
                    }"
                >
                    <div class="flex justify-between items-start">
                        <div class="flex-1">
                            <div class="font-medium text-sm text-gray-600 mb-1">
                                {{ message.type || 'message' }}
                            </div>
                            <div class="text-gray-800">
                                {{ message.message || JSON.stringify(message.data, null, 2) }}
                            </div>
                        </div>
                        <div class="text-xs text-gray-400 ml-4">
                            {{ formatTime(message.timestamp) }}
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Informações
        <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
            <h3 class="font-semibold text-blue-800 mb-2">Como funciona:</h3>
            <ul class="text-blue-700 text-sm space-y-1">
                <li>• Conexão automática quando você entra na página</li>
                <li>• Desconexão automática quando você sai da página</li>
                <li>• Reconexão automática em caso de perda de conexão</li>
                <li>• Mensagens são enviadas para todos os clientes conectados</li>
            </ul>
        </div> -->

        <!-- Teste de Alertas -->
        <div class="bg-orange-50 border border-orange-200 rounded-lg p-4 mt-6">
            <h3 class="font-semibold text-orange-800 mb-2">🧪 Teste de Alertas:</h3>
            <p class="text-orange-700 text-sm mb-3">
                Enviar um alerta de teste para o painel de monitoramento
            </p>
            <Button 
                @click="sendTestAlert"
                label="Enviar Alerta de Teste"
                severity="warning"
                :disabled="connectionStatus !== 'connected'"
            />
        </div>

        <!-- Navegação -->
        <div class="mt-6 flex gap-4 justify-center">
            
            <NuxtLink 
                to="/painel" 
                class="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
                📊 Painel de Monitoramento
            </NuxtLink>
        </div>
    </div>
</template>

<script setup>
// Composable para WebSocket
const {
    connectionStatus,
    messages,
    error,
    connect,
    disconnect,
    sendMessage,
    clearMessages
} = useWebSocket()

// Estado da página
const newMessage = ref('')

// Enviar mensagem de teste
const sendTestMessage = () => {
    if (newMessage.value.trim()) {
        sendMessage({
            type: 'user_message',
            message: newMessage.value.trim(),
            user: 'Usuário'
        })
        newMessage.value = ''
    }
}

// Enviar alerta de teste
const sendTestAlert = () => {
    sendMessage({
        type: 'send_test_alert'
    })
}

// Formatar timestamp
const formatTime = (timestamp) => {
    if (!timestamp) return ''
    return new Date(timestamp).toLocaleTimeString('pt-BR')
}

// Configuração da página
useSeoMeta({
    title: 'WebSocket Demo - Base Transsat',
    description: 'Demonstração de conexão WebSocket com auto-connect/disconnect'
})
</script>

<style lang="scss" scoped>
.fade-enter-active, .fade-leave-active {
    transition: opacity 0.3s;
}
.fade-enter-from, .fade-leave-to {
    opacity: 0;
}
</style>