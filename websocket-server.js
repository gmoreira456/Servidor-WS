// Servidor WebSocket standalone
import { WebSocketServer, WebSocket } from 'ws'

const wss = new WebSocketServer({ 
  port: 8080,
  perMessageDeflate: false 
})

console.log('🚀 WebSocket server iniciado na porta 8080')

// Mapa de clientes por canal
const channels = new Map()

// Função para adicionar cliente a um canal
const addClientToChannel = (ws, channel, clientId) => {
  if (!channels.has(channel)) {
    channels.set(channel, new Map())
  }
  channels.get(channel).set(clientId, ws)
  ws.channel = channel
  ws.clientId = clientId
  console.log(`📺 Cliente ${clientId} entrou no canal: ${channel}`)
}

// Função para remover cliente de um canal
const removeClientFromChannel = (ws) => {
  if (ws.channel && ws.clientId) {
    const channelClients = channels.get(ws.channel)
    if (channelClients) {
      channelClients.delete(ws.clientId)
      if (channelClients.size === 0) {
        channels.delete(ws.channel)
      }
    }
    console.log(`📺 Cliente ${ws.clientId} saiu do canal: ${ws.channel}`)
  }
}

// Função para enviar mensagem para um canal específico
const sendToChannel = (channel, message) => {
  console.log(`🔍 Tentando enviar para canal ${channel}`)
  const channelClients = channels.get(channel)
  
  if (channelClients) {
    console.log(`📺 Canal ${channel} tem ${channelClients.size} clientes`)
    let sentCount = 0
    
    channelClients.forEach((client, clientId) => {
      if (client.readyState === 1) { // WebSocket.OPEN
        try {
          client.send(JSON.stringify(message))
          sentCount++
          console.log(`✅ Mensagem enviada para cliente ${clientId}`)
        } catch (error) {
          console.error(`❌ Erro ao enviar para cliente ${clientId}:`, error)
        }
      } else {
        console.log(`⚠️ Cliente ${clientId} não está conectado (readyState: ${client.readyState})`)
      }
    })
    
    console.log(`📡 Mensagem enviada para canal ${channel}: ${sentCount}/${channelClients.size} clientes`)
    return sentCount
  } else {
    console.log(`❌ Canal ${channel} não existe ou está vazio`)
    return 0
  }
}

// Gerenciar conexões
wss.on('connection', (ws, request) => {
  const clientIp = request.socket.remoteAddress
  console.log(`✅ Cliente conectado: ${clientIp}`)

  // Enviar mensagem de boas-vindas
  ws.send(JSON.stringify({
    type: 'welcome',
    message: 'Conectado com sucesso ao WebSocket!',
    timestamp: new Date().toISOString()
  }))

  // Lidar com mensagens recebidas
  ws.on('message', (data) => {
    try {
      const message = JSON.parse(data.toString())
      console.log('📨 Mensagem recebida:', message)

      // Processar diferentes tipos de mensagem
      if (message.type === 'join_channel') {
        // Cliente quer entrar em um canal
        console.log(`🔔 Cliente solicitando entrada no canal: ${message.channel}`)
        addClientToChannel(ws, message.channel, message.clientId)
        
        // Mostrar estado atual dos canais
        console.log(`📊 Estado dos canais:`)
        channels.forEach((clients, channel) => {
          console.log(`  - ${channel}: ${clients.size} clientes`)
        })
        
        ws.send(JSON.stringify({
          type: 'channel_joined',
          channel: message.channel,
          message: `Conectado ao canal ${message.channel}`,
          timestamp: new Date().toISOString()
        }))

      } else if (message.type === 'send_test_alert') {
        // Enviar alerta de teste para canal de monitoramento
        const testAlert = {
          type: 'alert',
          title: 'Alerta de Teste Completo',
          description: 'Alerta de teste com dados completos e múltiplas localizações',
          message: 'Sistema de teste funcionando - Múltiplos sensores detectados',
          timestamp: new Date().toISOString(),
          data: [
            { id: 1, sensor: 'Temperatura', valor: '32.1°C', status: 'Alto', localizacao: 'Sede SP', coordenadas: 'Lat: -23.5505, Lng: -46.6333' },
            { id: 2, sensor: 'Umidade', valor: '75%', status: 'Alto', localizacao: 'Filial RJ', coordenadas: 'Lat: -22.9068, Lng: -43.1729' },
            { id: 3, sensor: 'Pressão', valor: '998 hPa', status: 'Baixo', localizacao: 'Filial BH', coordenadas: 'Lat: -19.9167, Lng: -43.9345' },
            { id: 4, sensor: 'Movimento', valor: 'Detectado', status: 'Alerta', localizacao: 'Sede SP - Entrada', coordenadas: 'Lat: -23.5515, Lng: -46.6343' }
          ],
          coordinates: {
            lat: -23.5505,
            lng: -46.6333,
            address: 'São Paulo, SP - Sede Principal'
          },
          // Múltiplas coordenadas para diferentes marcadores
          locations: [
            { lat: -23.5505, lng: -46.6333, name: 'Sede SP', type: 'Temperatura', status: 'Alto' },
            { lat: -22.9068, lng: -43.1729, name: 'Filial RJ', type: 'Umidade', status: 'Alto' },
            { lat: -19.9167, lng: -43.9345, name: 'Filial BH', type: 'Pressão', status: 'Baixo' }
          ]
        }
        
        console.log('🚨 Enviando alerta de teste para canal monitoring...')
        const sentCount = sendToChannel('monitoring', testAlert)
        
        // Confirmar envio para quem solicitou
        ws.send(JSON.stringify({
          type: 'alert_sent',
          message: `Alerta de teste enviado para ${sentCount} clientes no canal monitoring`,
          timestamp: new Date().toISOString()
        }))

      } else {
        // Ecoar a mensagem para todos os clientes conectados (comportamento antigo)
        console.log('📢 Enviando broadcast para todos os clientes')
        wss.clients.forEach((client) => {
          if (client.readyState === 1) { // WebSocket.OPEN
            client.send(JSON.stringify({
              type: 'broadcast',
              data: message,
              timestamp: new Date().toISOString()
            }))
          }
        })
      }
    } catch (error) {
      console.error('❌ Erro ao processar mensagem:', error)
    }
  })

  // Lidar com desconexões
  ws.on('close', () => {
    removeClientFromChannel(ws)
    console.log(`❌ Cliente desconectado: ${clientIp}`)
  })

  // Lidar com erros
  ws.on('error', (error) => {
    console.error('❌ Erro WebSocket:', error)
  })
})

// Enviar alertas de teste automaticamente a cada 30 segundos (para demonstração)
setInterval(() => {
  if (channels.has('monitoring')) {
    const alerts = [
      {
        type: 'alert',
        title: 'Alerta de Temperatura',
        description: 'Temperatura alta detectada no sensor 01',
        message: 'Temperatura de 35°C detectada - Limite: 30°C',
        timestamp: new Date().toISOString(),
        data: [
          { sensor: 'TEMP_01', valor: '35.2°C', limite: '30°C', status: 'CRITICO', localizacao: 'Sala de Servidores' },
          { sensor: 'TEMP_02', valor: '28.1°C', limite: '30°C', status: 'OK', localizacao: 'Escritório' }
        ],
        coordinates: { lat: -23.5505, lng: -46.6333 }
      },
      {
        type: 'alert', 
        title: 'Movimento Detectado',
        description: 'Movimento detectado em área restrita',
        message: 'Sensor de movimento ativado às ' + new Date().toLocaleTimeString(),
        timestamp: new Date().toISOString(),
        data: [
          { sensor: 'MOV_01', status: 'ATIVO', localizacao: 'Entrada Principal', horario: new Date().toLocaleTimeString() },
          { sensor: 'MOV_02', status: 'INATIVO', localizacao: 'Saída Emergência', horario: '-' }
        ],
        coordinates: { lat: -23.5515, lng: -46.6343 }
      },
      {
        type: 'alert',
        title: 'Falha de Sistema',
        description: 'Sistema de backup apresentou falha',
        message: 'Backup automático falhou - Verificação necessária',
        timestamp: new Date().toISOString(),
        data: [
          { sistema: 'Backup Principal', status: 'FALHA', ultimoBackup: '2 horas atrás' },
          { sistema: 'Backup Secundário', status: 'OK', ultimoBackup: '10 min atrás' }
        ],
        coordinates: { lat: -23.5525, lng: -46.6353 }
      }
    ]
    
    // Enviar um alerta aleatório
    const randomAlert = alerts[Math.floor(Math.random() * alerts.length)]
    sendToChannel('monitoring', randomAlert)
    console.log('🚨 Alerta automático enviado:', randomAlert.title)
  }
}, 45000) // A cada 45 segundos

// Enviar ping para manter conexões ativas  
setInterval(() => {
  wss.clients.forEach((ws) => {
    if (ws.readyState === 1) { // WebSocket.OPEN
      ws.ping()
    }
  })
}, 30000) // A cada 30 segundos

// Lidar com encerramento do processo
process.on('SIGINT', () => {
  console.log('\n🔌 Encerrando servidor WebSocket...')
  wss.close(() => {
    console.log('✅ Servidor WebSocket encerrado')
    process.exit(0)
  })
})