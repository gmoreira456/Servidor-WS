import { WebSocketServer } from 'ws'

let wss = null
let server = null

export default defineEventHandler(async (event) => {
  // Verificar se é uma requisição de upgrade para WebSocket
  const { node } = event
  
  if (!wss) {
    // Criar servidor WebSocket
    wss = new WebSocketServer({ 
      port: 8080,  // Mudado para porta 8080
      perMessageDeflate: false 
    })

    console.log('🚀 WebSocket server iniciado na porta 8080')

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

          // Ecoar a mensagem para todos os clientes conectados
          wss.clients.forEach((client) => {
            if (client.readyState === WebSocketServer.OPEN) {
              client.send(JSON.stringify({
                type: 'broadcast',
                data: message,
                timestamp: new Date().toISOString()
              }))
            }
          })
        } catch (error) {
          console.error('❌ Erro ao processar mensagem:', error)
        }
      })

      // Lidar com desconexões
      ws.on('close', () => {
        console.log(`❌ Cliente desconectado: ${clientIp}`)
      })

      // Lidar com erros
      ws.on('error', (error) => {
        console.error('❌ Erro WebSocket:', error)
      })
    })

    // Enviar ping para manter conexões ativas
    setInterval(() => {
      wss.clients.forEach((ws) => {
        if (ws.readyState === WebSocketServer.OPEN) {
          ws.ping()
        }
      })
    }, 30000) // A cada 30 segundos
  }

  return {
    status: 'WebSocket server running',
    port: 8080,  // Atualizado para nova porta
    clients: wss ? wss.clients.size : 0
  }
})