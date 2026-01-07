// Plugin para inicializar WebSocket server
export default async () => {
    // Este plugin roda no servidor
    if (process.server) {
        try {
            console.log('🔌 Plugin WebSocket carregado')
        } catch (error) {
            console.error('❌ Erro no plugin WebSocket:', error)
        }
    }
}