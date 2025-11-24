#!/bin/bash
set -e

echo "🚀 DEPLOY FINAL VPS - Com Client-Token"
echo "======================================"
echo ""

# 1. Parar processos
echo "⏹️  Parando aplicação..."
pkill -f "node dist/index.js" || true
sleep 2

# 2. Ir para diretório
cd /opt/whatsapp-agent

# 3. Atualizar código do GitHub
echo "📥 Atualizando código do GitHub..."
git fetch origin main
git reset --hard origin/main
echo "✅ Código atualizado!"

# 4. Instalar dependências
echo "📦 Instalando dependências..."
npm install
echo "✅ Dependências instaladas!"

# 5. Criar .env.production
echo "🔐 Criando .env.production..."
cat > .env.production << 'EOF'
DATABASE_URL=postgresql://neondb_owner:npg_T3C5iYtSRHOg@ep-sparkling-wind-a6ospx53.us-west-2.aws.neon.tech/neondb?sslmode=require
OPENAI_API_KEY=sk-proj-h3LtafkShN-yZ3JkPAC4iKjVjyFpXjF_E65GD7fL_4_VzOtmO0z7UNJoKmLtQbWIIFWR_GT3BlbkFJVu9uF5x60gjVE7uTZeKtqmpBu_vQbdlJ8YVtAWqpqVwXoUgwKYMoCSGJYU5SSlb_AA
NODE_ENV=production
EOF
chmod 600 .env.production
echo "✅ .env.production criado!"

# 6. Build
echo "🔨 Fazendo build..."
npm run build
echo "✅ Build concluído!"

# 7. Testar se client_token existe no banco
echo "🗄️  Verificando coluna client_token no banco..."
export DATABASE_URL="postgresql://neondb_owner:npg_T3C5iYtSRHOg@ep-sparkling-wind-a6ospx53.us-west-2.aws.neon.tech/neondb?sslmode=require"

# Usar Node.js para rodar query (já que psql não está instalado)
cat > /tmp/check-db.js << 'DBCHECK'
import pg from 'pg';
const { Client } = pg;

const client = new Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

try {
  await client.connect();
  
  // Verificar se coluna existe
  const { rows } = await client.query(`
    SELECT column_name 
    FROM information_schema.columns 
    WHERE table_name = 'zapi_config' AND column_name = 'client_token'
  `);
  
  if (rows.length === 0) {
    console.log('⚠️  Coluna client_token NÃO existe. Adicionando...');
    await client.query('ALTER TABLE zapi_config ADD COLUMN client_token TEXT');
    console.log('✅ Coluna client_token adicionada!');
  } else {
    console.log('✅ Coluna client_token já existe!');
  }
  
  await client.end();
} catch (error) {
  console.error('❌ Erro ao verificar banco:', error.message);
  process.exit(1);
}
DBCHECK

node --input-type=module /tmp/check-db.js

# 8. Iniciar aplicação
echo ""
echo "🚀 Iniciando aplicação..."
source .env.production
nohup node dist/index.js > /tmp/app.log 2>&1 &
sleep 4

# 9. Testar endpoint
echo ""
echo "🧪 Testando endpoint /api/config/zapi..."
sleep 2
RESPONSE=$(curl -s http://localhost:5000/api/config/zapi)
echo "$RESPONSE" | grep -q "webhookUrl" && echo "✅ API respondendo!" || echo "❌ API não está respondendo"

# 10. Mostrar logs
echo ""
echo "================================"
echo "✅ DEPLOY CONCLUÍDO!"
echo "================================"
echo ""
echo "📊 Últimas 25 linhas de log:"
tail -25 /tmp/app.log
echo ""
echo "🌐 Aplicação disponível em: http://173.208.232.72:5000"
echo "📝 Logs em tempo real: tail -f /tmp/app.log"
echo "🔍 Testar Client-Token: acesse Settings na aplicação"
echo ""
