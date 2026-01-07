# WebSocket Demo - Base Transsat

Este projeto implementa um servidor WebSocket que conecta automaticamente quando você acessa a página e desconecta quando sai dela.

## 🚀 Como Executar

### Método 1: Comandos Separados

1. **Instalar dependências:**
   ```bash
   npm install
   ```

2. **Iniciar servidor WebSocket:**
   ```bash
   npm run websocket
   ```

3. **Em outro terminal, iniciar aplicação Nuxt.js:**
   ```bash
   npm run dev
   ```

### Método 2: Comando Único (Recomendado)

```bash
npm run dev:full
```

Este comando inicia ambos os servidores simultaneamente.

## 🔌 Funcionalidades

### Conexão Automática
- ✅ Conecta automaticamente ao WebSocket quando a página é carregada
- ✅ Desconecta automaticamente quando a página é fechada
- ✅ Reconecta automaticamente em caso de perda de conexão
- ✅ Gerencia visibilidade da página (background/foreground)

### Interface
- 📊 **Status de Conexão**: Indicador visual do estado da conexão
- 💬 **Envio de Mensagens**: Interface para enviar mensagens em tempo real
- 📨 **Mensagens Recebidas**: Lista de todas as mensagens recebidas
- 🔄 **Controles Manuais**: Botões para conectar/desconectar manualmente

## 🛠️ Arquitetura

### Servidor WebSocket (`websocket-server.js`)
- Porta: `8080`
- Suporte a múltiplos clientes
- Broadcast de mensagens para todos os clientes conectados
- Heartbeat (ping) para manter conexões ativas
- Logs detalhados de conexões/desconexões

### Cliente (`composables/useWebSocket.js`)
- Composable Vue 3 reativo
- Gerenciamento automático do ciclo de vida
- Estados: `disconnected`, `connecting`, `connected`, `error`
- Tratamento de erros e reconexão automática
- Integração com hooks do Vue (onMounted, onBeforeUnmount)

### Interface (`pages/index.vue`)
- Interface responsiva com Tailwind CSS
- Componentes PrimeVue
- Indicadores visuais de status
- Histórico de mensagens em tempo real

## 📡 API WebSocket

### Mensagens do Servidor

**Welcome Message:**
```json
{
  "type": "welcome",
  "message": "Conectado com sucesso ao WebSocket!",
  "timestamp": "2025-01-06T14:00:00.000Z"
}
```

**Broadcast Message:**
```json
{
  "type": "broadcast",
  "data": {
    "type": "user_message",
    "message": "Olá mundo!",
    "user": "Usuário",
    "clientId": "client_abc123",
    "timestamp": "2025-01-06T14:00:00.000Z"
  },
  "timestamp": "2025-01-06T14:00:00.000Z"
}
```

### Mensagens do Cliente

**User Message:**
```json
{
  "type": "user_message",
  "message": "Sua mensagem aqui",
  "user": "Usuário",
  "clientId": "client_abc123",
  "timestamp": "2025-01-06T14:00:00.000Z"
}
```

## 🔧 Configuração

### Portas
- **WebSocket Server**: `8080`
- **Nuxt.js App**: `3000`

### URLs
- **Aplicação**: `http://localhost:3000`
- **WebSocket**: `ws://localhost:8080`

## 📝 Personalização

Para personalizar a URL do WebSocket, edite o arquivo [`composables/useWebSocket.js`](composables/useWebSocket.js):

```javascript
export const useWebSocket = (url = 'ws://localhost:8080') => {
  // Seu código aqui
}
```

## 🐛 Troubleshooting

### Problemas Comuns

1. **Erro de conexão WebSocket**
   - Verifique se o servidor WebSocket está rodando na porta 8080
   - Confirme que não há firewall bloqueando a porta

2. **Página não carrega**
   - Verifique se o servidor Nuxt.js está rodando na porta 3000
   - Confirme que todas as dependências foram instaladas

3. **Avisos de módulo**
   - O package.json já inclui `"type": "module"` para resolver avisos de ES modules

## 📦 Dependências Principais

- **ws**: Biblioteca WebSocket para Node.js
- **nuxt**: Framework Vue.js
- **primevue**: Biblioteca de componentes UI
- **tailwindcss**: Framework de CSS utilitário
- **concurrently**: Para executar múltiplos comandos

## 🔄 Estados do WebSocket

| Estado | Descrição | Cor do Indicador |
|--------|-----------|------------------|
| `disconnected` | Não conectado | 🔴 Vermelho |
| `connecting` | Tentando conectar | 🟡 Amarelo |
| `connected` | Conectado com sucesso | 🟢 Verde |
| `error` | Erro na conexão | 🔴 Vermelho |

## 📱 Recursos de Mobilidade

- Interface responsiva que funciona em dispositivos móveis
- Gerenciamento automático de visibilidade da página
- Reconexão inteligente quando o app volta do background