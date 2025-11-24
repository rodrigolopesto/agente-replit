# 🤖 WhatsApp AI Agent - Cidade Viva

Plataforma de automação de vendas via WhatsApp com IA, especialmente configurada para o loteamento Cidade Viva em Luzimangues/TO.

## ✨ Funcionalidades

- 🤖 **IA Ultra-Humanizada**: Conversação natural em português brasileiro com expressões regionais do Tocantins
- 💬 **WhatsApp Integration**: Recebe e envia mensagens via Z-API
- 📊 **Gerenciamento de Leads**: Dashboard completo para acompanhamento de conversas e leads
- 💰 **Simulações Automáticas**: Detecta pedidos de simulação e calcula valores de parcelas automaticamente
- 📸 **Suporte a Mídia**: Processa imagens, vídeos, documentos e áudios do WhatsApp
- 📈 **Google Sheets Integration**: Consulta disponibilidade de lotes em tempo real
- 🎯 **Gatilhos Mentais**: Escassez, urgência e prova social aplicados naturalmente nas conversas
- 📱 **Interface Moderna**: Dashboard responsivo com Material Design 3

## 🚀 Quick Start (Desenvolvimento)

### Pré-requisitos

- Node.js 20+
- PostgreSQL database
- OpenAI API key
- Z-API credentials (WhatsApp)
- Google Service Account (para Sheets)

### Instalação

```bash
# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp .env.example .env
# Editar .env com suas credenciais

# Rodar migrations do banco
npm run db:push

# Iniciar em modo desenvolvimento
npm run dev
```

A aplicação estará disponível em http://localhost:5000

## 📦 Deploy em Produção (VPS)

Para fazer deploy completo em uma VPS Ubuntu, consulte o guia detalhado:

👉 **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Guia completo de deployment

### Resumo do Deploy

1. Preparar VPS (Ubuntu 22 LTS)
2. Configurar PostgreSQL (recomendado: Neon/Supabase)
3. Clonar repositório via GitHub
4. Configurar variáveis de ambiente (.env)
5. Build e deploy com systemd + Nginx
6. Configurar HTTPS com Let's Encrypt
7. Deploy automático via GitHub Actions

## 🏗️ Arquitetura

### Frontend
- React 18 + TypeScript
- Vite (build tool)
- TailwindCSS + shadcn/ui
- TanStack Query (state management)
- Wouter (routing)

### Backend
- Node.js + Express
- PostgreSQL + Drizzle ORM
- OpenAI GPT-4o-mini
- Z-API (WhatsApp)
- Google Sheets API

## 📁 Estrutura do Projeto

```
├── client/              # Frontend React
│   ├── src/
│   │   ├── components/  # Componentes UI
│   │   ├── pages/       # Páginas da aplicação
│   │   └── lib/         # Utilities e configs
├── server/              # Backend Express
│   ├── routes.ts        # API routes
│   ├── storage.ts       # Database queries
│   ├── openai.ts        # IA integration
│   ├── zapi.ts          # WhatsApp integration
│   └── sheets.ts        # Google Sheets integration
├── shared/              # Código compartilhado
│   └── schema.ts        # Database schema + Zod validation
├── scripts/             # Scripts de deployment
└── .github/workflows/   # CI/CD GitHub Actions
```

## 🔧 Scripts Disponíveis

```bash
# Desenvolvimento
npm run dev              # Inicia servidor de desenvolvimento

# Produção
npm run build            # Build frontend + backend
npm start                # Inicia servidor de produção

# Database
npm run db:push          # Sincroniza schema com banco

# Type checking
npm run check            # Verifica tipos TypeScript
```

## 🔐 Variáveis de Ambiente

Consulte `.env.example` para a lista completa de variáveis necessárias.

### Principais variáveis:

- `DATABASE_URL` - Connection string do PostgreSQL
- `OPENAI_API_KEY` - API key da OpenAI
- `SESSION_SECRET` - Secret para sessions
- `ZAPI_*` - Credenciais do Z-API
- `SHEETS_*` - Configuração Google Sheets

## 📊 Páginas da Aplicação

### 1. Dashboard
Visão geral com métricas:
- Total de leads
- Conversas ativas
- Taxa de resposta
- Mensagens recentes

### 2. Conversas
Gerenciamento completo de conversas:
- Lista de conversas com leads
- Histórico de mensagens
- Informações do lead
- Status da conversa

### 3. Leads
Gerenciamento de leads:
- Lista de todos os leads
- Filtros e busca
- Informações detalhadas
- Tags e status

### 4. Treinamento
Configuração do comportamento da IA:
- Personalidade do agente
- Base de conhecimento
- Tom de voz
- Estilo de resposta

### 5. Configurações
Integrações externas:
- Z-API (WhatsApp)
- Google Sheets
- Testes de conexão

## 🎯 Treinamento - Cidade Viva

O agente está pré-configurado para vendas do loteamento Cidade Viva com:

- Personalidade informal e regional (Tocantins)
- Base de conhecimento sobre os lotes
- Preços e condições de pagamento
- Gatilhos mentais de vendas
- Técnicas de tratamento de objeções

Para ajustar, use a página **Treinamento** na interface.

## 🔒 Segurança

- Autenticação via express-session
- Secrets gerenciados via variáveis de ambiente
- Rate limiting no webhook Z-API
- Validação de dados com Zod
- HTTPS em produção (via Let's Encrypt)

## 📝 License

MIT

## 🤝 Suporte

Para dúvidas sobre deployment ou configuração, consulte [DEPLOYMENT.md](./DEPLOYMENT.md)

---

**Desenvolvido para Cidade Viva** - Loteamento em Luzimangues/TO 🏘️
