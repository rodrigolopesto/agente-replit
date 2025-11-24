#!/bin/bash
set -e

echo "🚀 Iniciando deploy VPS..."

# 1. Parar aplicação anterior
echo "⏹️  Parando processos Node.js..."
pkill -f "node dist/index.js" || true
sleep 2

# 2. Limpar diretório antigo
cd /opt
sudo rm -rf whatsapp-agent
echo "🗑️  Diretório limpo"

# 3. Clonar do GitHub
echo "📥 Clonando do GitHub..."
sudo git clone https://github.com/rodrigolopesto/agente-replit.git whatsapp-agent
sudo chown -R administrator:administrator whatsapp-agent
cd whatsapp-agent

# 4. Criar .env.production com secrets
echo "🔐 Criando .env.production..."
cat > .env.production << 'EOF'
DATABASE_URL=postgresql://neondb_owner:npg_T3C5iYtSRHOg@ep-sparkling-wind-a6ospx53.us-west-2.aws.neon.tech/neondb?sslmode=require
OPENAI_API_KEY=sk-proj-h3LtafkShN-yZ3JkPAC4iKjVjyFpXjF_E65GD7fL_4_VzOtmO0z7UNJoKmLtQbWIIFWR_GT3BlbkFJVu9uF5x60gjVE7uTZeKtqmpBu_vQbdlJ8YVtAWqpqVwXoUgwKYMoCSGJYU5SSlb_AA
NODE_ENV=production
EOF
chmod 600 .env.production

# 5. Instalar dependências
echo "📦 Instalando dependências..."
npm install --production

# 6. Rodar migration do client_token
echo "🗄️  Adicionando coluna client_token..."
export DATABASE_URL="postgresql://neondb_owner:npg_T3C5iYtSRHOg@ep-sparkling-wind-a6ospx53.us-west-2.aws.neon.tech/neondb?sslmode=require"
psql "$DATABASE_URL" -c "ALTER TABLE zapi_config ADD COLUMN IF NOT EXISTS client_token TEXT;"

# 7. Build da aplicação
echo "🔨 Building aplicação..."
npm run build

# 8. Iniciar aplicação
echo "🚀 Iniciando aplicação..."
source .env.production
nohup node dist/index.js > /tmp/app.log 2>&1 &

# 9. Aguardar e verificar logs
sleep 4
echo ""
echo "================================"
echo "✅ DEPLOY CONCLUÍDO!"
echo "================================"
echo ""
echo "📊 Últimas 30 linhas de log:"
tail -30 /tmp/app.log
echo ""
echo "🌐 Teste a aplicação em: http://173.208.232.72:5000"
echo ""
echo "💡 Para ver logs em tempo real: tail -f /tmp/app.log"
