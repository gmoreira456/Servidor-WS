export const useWebSocket = (url = 'ws://localhost:8080') => {
  const ws = ref(null)
  const connectionStatus = ref('disconnected') // disconnected, connecting, connected, error
  const messages = ref([])
  const error = ref(null)

  // Conectar ao WebSocket
  const connect = () => {
    if (ws.value?.readyState === WebSocket.OPEN) {
      console.log('⚠️ WebSocket já está conectado')
      return
    }

    try {
      connectionStatus.value = 'connecting'
      error.value = null
      
      ws.value = new WebSocket(url)

      // Evento de abertura da conexão
      ws.value.onopen = () => {
        connectionStatus.value = 'connected'
        console.log('✅ Conectado ao WebSocket')
      }

      // Evento de recebimento de mensagem
      ws.value.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          messages.value.push({
            ...data,
            id: Date.now() + Math.random()
          })
          console.log('📨 Mensagem recebida:', data)
        } catch (err) {
          console.error('❌ Erro ao parsear mensagem:', err)
        }
      }

      // Evento de fechamento da conexão
      ws.value.onclose = (event) => {
        connectionStatus.value = 'disconnected'
        console.log('❌ WebSocket desconectado:', event.code, event.reason)
        
        // Reconectar automaticamente se não foi fechamento intencional
        if (event.code !== 1000) {
          setTimeout(() => {
            console.log('🔄 Tentando reconectar...')
            connect()
          }, 3000)
        }
      }

      // Evento de erro
      ws.value.onerror = (event) => {
        connectionStatus.value = 'error'
        error.value = 'Erro na conexão WebSocket'
        console.error('❌ Erro WebSocket:', event)
      }

    } catch (err) {
      connectionStatus.value = 'error'
      error.value = err.message
      console.error('❌ Erro ao conectar:', err)
    }
  }

  // Desconectar do WebSocket
  const disconnect = () => {
    if (ws.value) {
      ws.value.close(1000, 'Desconexão intencional')
      ws.value = null
    }
    connectionStatus.value = 'disconnected'
    console.log('🔌 Desconectado do WebSocket')
  }

  // Enviar mensagem
  const sendMessage = (message) => {
    if (ws.value?.readyState === WebSocket.OPEN) {
      const messageData = {
        ...message,
        clientId: 'client_' + Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toISOString()
      }
      
      ws.value.send(JSON.stringify(messageData))
      console.log('📤 Mensagem enviada:', messageData)
      return true
    } else {
      console.warn('⚠️ WebSocket não está conectado')
      return false
    }
  }

  // Limpar mensagens
  const clearMessages = () => {
    messages.value = []
  }

  // Conectar automaticamente quando o composable é usado
  onMounted(() => {
    connect()
  })

  // Desconectar quando o componente é desmontado
  onBeforeUnmount(() => {
    disconnect()
  })

  // Lidar com visibilidade da página
  const handleVisibilityChange = () => {
    if (document.hidden) {
      console.log('📱 Página ficou em segundo plano')
    } else {
      console.log('📱 Página voltou ao primeiro plano')
      // Reconectar se necessário
      if (connectionStatus.value === 'disconnected') {
        connect()
      }
    }
  }

  onMounted(() => {
    document.addEventListener('visibilitychange', handleVisibilityChange)
  })

  onBeforeUnmount(() => {
    document.removeEventListener('visibilitychange', handleVisibilityChange)
  })

  return {
    ws: readonly(ws),
    connectionStatus: readonly(connectionStatus),
    messages: readonly(messages),
    error: readonly(error),
    connect,
    disconnect,
    sendMessage,
    clearMessages
  }
}