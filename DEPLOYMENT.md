# 🚀 Deployment Guide - WhatsApp AI Agent

Guia completo para fazer deploy do WhatsApp AI Agent em uma VPS Ubuntu.

## 📋 Pré-requisitos

- VPS com Ubuntu 22.04 LTS ou superior
- Acesso SSH (root ou sudo)
- Domínio apontado para o IP da VPS (opcional, mas recomendado para HTTPS)
- Conta GitHub
- Serviços externos configurados:
  - OpenAI API key
  - Z-API (WhatsApp) credentials
  - PostgreSQL database (recomendado: Neon, Supabase, ou similar)
  - Google Service Account (para Google Sheets)

---

## 🔧 Parte 1: Preparação da VPS

### 1.1 Conectar via SSH

```bash
ssh administrator@173.208.232.72 -p 22
```

### 1.2 Atualizar sistema e instalar dependências

```bash
# Atualizar pacotes
sudo apt update && sudo apt upgrade -y

# Instalar ferramentas essenciais
sudo apt install -y git curl wget build-essential ufw fail2ban nginx certbot python3-certbot-nginx

# Configurar firewall
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw enable
```

### 1.3 Instalar Node.js 20 LTS (via nvm)

```bash
# Instalar nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Recarregar shell
source ~/.bashrc

# Instalar Node.js 20
nvm install 20
nvm use 20
nvm alias default 20

# Verificar instalação
node --version  # Deve mostrar v20.x.x
npm --version
```

### 1.4 Criar usuário para a aplicação

```bash
# Criar usuário não-root para rodar a aplicação
sudo useradd -m -s /bin/bash whatsapp-agent

# Criar diretório da aplicação
sudo mkdir -p /opt/whatsapp-agent
sudo chown whatsapp-agent:whatsapp-agent /opt/whatsapp-agent
```

---

## 📦 Parte 2: Configuração do PostgreSQL

**Recomendação:** Use um serviço gerenciado como [Neon](https://neon.tech), [Supabase](https://supabase.com), ou DigitalOcean Managed Databases para maior confiabilidade e backups automáticos.

### Opção A: PostgreSQL Gerenciado (Recomendado)

1. Criar database no Neon/Supabase
2. Copiar a connection string (DATABASE_URL)
3. Pular para a Parte 3

### Opção B: PostgreSQL Auto-hospedado na VPS

```bash
# Instalar PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Iniciar serviço
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Criar database e usuário
sudo -u postgres psql << EOF
CREATE DATABASE whatsapp_agent;
CREATE USER whatsapp_user WITH ENCRYPTED PASSWORD 'sua-senha-segura';
GRANT ALL PRIVILEGES ON DATABASE whatsapp_agent TO whatsapp_user;
\q
EOF

# Configurar acesso local (editar pg_hba.conf se necessário)
# DATABASE_URL será: postgres://whatsapp_user:sua-senha-segura@localhost:5432/whatsapp_agent
```

---

## 🔑 Parte 3: Configurar Secrets e Variáveis de Ambiente

### 3.1 Criar arquivo .env

```bash
# Mudar para usuário da aplicação
sudo su - whatsapp-agent

# Ir para diretório da aplicação
cd /opt/whatsapp-agent

# Criar .env com as variáveis necessárias
nano .env
```

**Conteúdo do .env** (adapte com seus valores):

```bash
# Server
PORT=5000
NODE_ENV=production
BASE_URL=https://seudominio.com  # ou http://173.208.232.72

# Database (use managed service ou self-hosted)
DATABASE_URL=postgres://user:password@host:port/database?sslmode=require
SESSION_SECRET=$(openssl rand -base64 32)

# OpenAI
OPENAI_API_KEY=sk-your-openai-api-key-here

# Z-API (pode configurar depois pela UI)
ZAPI_INSTANCE_ID=
ZAPI_TOKEN=
ZAPI_BASE_URL=https://api.z-api.io

# Google Sheets
SHEETS_SPREADSHEET_ID=12EXjr6W9x9s0B69x3gbR18D4x0T0ifjlmKTdFn42IVg
SHEETS_SHEET_NAME=pagina 1
```

**Proteger o arquivo:**

```bash
chmod 600 /opt/whatsapp-agent/.env
```

### 3.2 Configurar Google Service Account

1. Criar Service Account no Google Cloud Console
2. Baixar JSON key
3. Upload para VPS:

```bash
# No seu computador local
scp google-service-account.json administrator@173.208.232.72:/tmp/

# Na VPS
sudo mv /tmp/google-service-account.json /opt/whatsapp-agent/
sudo chown whatsapp-agent:whatsapp-agent /opt/whatsapp-agent/google-service-account.json
sudo chmod 600 /opt/whatsapp-agent/google-service-account.json
```

4. Adicionar ao .env:

```bash
GOOGLE_SERVICE_ACCOUNT_PATH=/opt/whatsapp-agent/google-service-account.json
```

---

## 🐙 Parte 4: Configurar GitHub Repository

### 4.1 Criar repositório no GitHub

1. Ir para https://github.com/new
2. Criar repositório (ex: `whatsapp-ai-agent`)
3. **Não** inicializar com README (vamos fazer push do código existente)

### 4.2 Configurar Git localmente (no Replit)

```bash
# Inicializar git (se ainda não estiver)
git init

# Adicionar remote
git remote add origin https://github.com/SEU-USUARIO/whatsapp-ai-agent.git

# Adicionar todos os arquivos
git add .

# Commit
git commit -m "Initial commit - WhatsApp AI Agent"

# Push para GitHub
git push -u origin main
```

### 4.3 Configurar SSH Deploy Key na VPS

```bash
# Na VPS, como usuário whatsapp-agent
sudo su - whatsapp-agent
ssh-keygen -t ed25519 -C "deploy@vps" -f ~/.ssh/github_deploy -N ""

# Mostrar a chave pública
cat ~/.ssh/github_deploy.pub
```

Copiar a chave pública e adicionar ao GitHub:
- Ir para: Settings > Deploy keys > Add deploy key
- Colar a chave
- ✅ Marcar "Allow write access" se for usar para deploy automático

---

## 🚀 Parte 5: Deploy Manual (Primeira vez)

### 5.1 Clonar repositório na VPS

```bash
# Como usuário whatsapp-agent
sudo su - whatsapp-agent
cd /opt/whatsapp-agent

# Configurar Git para usar SSH key
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/github_deploy

# Clonar repo
git clone git@github.com:SEU-USUARIO/whatsapp-ai-agent.git .
```

### 5.2 Instalar dependências e build

```bash
# Instalar dependências (production only)
npm ci --production=false

# Build da aplicação
npm run build

# Rodar migrations do banco
npm run db:push
```

### 5.3 Testar manualmente

```bash
# Testar se o build funcionou
npm start

# Se funcionar, você verá: "serving on port 5000"
# Testar em outro terminal:
curl http://localhost:5000/api/stats

# Ctrl+C para parar
```

---

## ⚙️ Parte 6: Configurar Systemd Service

### 6.1 Criar arquivo de serviço

```bash
# Sair do usuário whatsapp-agent
exit

# Criar service file
sudo nano /etc/systemd/system/whatsapp-agent.service
```

**Conteúdo do arquivo:**

```ini
[Unit]
Description=WhatsApp AI Agent
After=network.target

[Service]
Type=simple
User=whatsapp-agent
WorkingDirectory=/opt/whatsapp-agent
EnvironmentFile=/opt/whatsapp-agent/.env
ExecStart=/home/whatsapp-agent/.nvm/versions/node/v20.18.1/bin/node /opt/whatsapp-agent/dist/index.js
Restart=always
RestartSec=10
StandardOutput=journal
StandardError=journal
SyslogIdentifier=whatsapp-agent

[Install]
WantedBy=multi-user.target
```

**⚠️ Ajustar o caminho do Node:**

```bash
# Como whatsapp-agent, descobrir caminho correto do node
sudo su - whatsapp-agent
which node
# Exemplo: /home/whatsapp-agent/.nvm/versions/node/v20.18.1/bin/node
exit

# Atualizar ExecStart com o caminho correto
```

### 6.2 Habilitar e iniciar serviço

```bash
# Recarregar systemd
sudo systemctl daemon-reload

# Habilitar auto-start no boot
sudo systemctl enable whatsapp-agent

# Iniciar serviço
sudo systemctl start whatsapp-agent

# Verificar status
sudo systemctl status whatsapp-agent

# Ver logs
sudo journalctl -u whatsapp-agent -f
```

---

## 🌐 Parte 7: Configurar Nginx Reverse Proxy

### 7.1 Criar configuração do Nginx

```bash
sudo nano /etc/nginx/sites-available/whatsapp-agent
```

**Conteúdo (HTTP básico):**

```nginx
server {
    listen 80;
    server_name 173.208.232.72;  # ou seudominio.com

    client_max_body_size 50M;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        
        # Headers para WebSocket
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        
        # Headers adicionais
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Rate limiting para webhook
    location /api/webhook/zapi {
        limit_req zone=webhook burst=10 nodelay;
        proxy_pass http://localhost:5000;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    # Compressão
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
}

# Rate limiting zone
limit_req_zone $binary_remote_addr zone=webhook:10m rate=10r/s;
```

### 7.2 Ativar configuração

```bash
# Criar link simbólico
sudo ln -s /etc/nginx/sites-available/whatsapp-agent /etc/nginx/sites-enabled/

# Remover default se existir
sudo rm /etc/nginx/sites-enabled/default

# Testar configuração
sudo nginx -t

# Reiniciar Nginx
sudo systemctl restart nginx
```

### 7.3 Configurar HTTPS com Let's Encrypt (se tiver domínio)

```bash
# Obter certificado SSL
sudo certbot --nginx -d seudominio.com

# Certbot vai configurar automaticamente o Nginx para HTTPS
# Testar renovação automática
sudo certbot renew --dry-run
```

---

## 🤖 Parte 8: GitHub Actions (Deploy Automático)

### 8.1 Adicionar secrets ao GitHub

No repositório do GitHub, ir em: **Settings > Secrets and variables > Actions**

Adicionar os seguintes secrets:
- `VPS_HOST`: 173.208.232.72
- `VPS_PORT`: 22
- `VPS_USER`: administrator
- `VPS_SSH_KEY`: (conteúdo da chave privada SSH - criar uma nova específica para CI/CD)

### 8.2 Criar workflow file

Criar arquivo `.github/workflows/deploy.yml`:

```yaml
name: Deploy to VPS

on:
  push:
    branches: [ main ]
  workflow_dispatch:

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - name: Checkout code
      uses: actions/checkout@v3
    
    - name: Deploy to VPS
      uses: appleboy/ssh-action@master
      with:
        host: ${{ secrets.VPS_HOST }}
        username: ${{ secrets.VPS_USER }}
        key: ${{ secrets.VPS_SSH_KEY }}
        port: ${{ secrets.VPS_PORT }}
        script: |
          cd /opt/whatsapp-agent
          sudo -u whatsapp-agent bash << 'EOF'
          source ~/.bashrc
          
          # Pull latest code
          git pull origin main
          
          # Install dependencies
          npm ci --production=false
          
          # Build
          npm run build
          
          # Run database migrations
          npm run db:push
          EOF
          
          # Restart service
          sudo systemctl restart whatsapp-agent
          
          # Check status
          sleep 3
          sudo systemctl status whatsapp-agent --no-pager
```

### 8.3 Testar deploy automático

```bash
# Fazer uma mudança pequena
echo "# Test" >> README.md

# Commit e push
git add .
git commit -m "Test auto-deploy"
git push origin main

# Acompanhar no GitHub Actions
```

---

## 📊 Parte 9: Monitoramento e Manutenção

### 9.1 Ver logs da aplicação

```bash
# Logs em tempo real
sudo journalctl -u whatsapp-agent -f

# Últimas 100 linhas
sudo journalctl -u whatsapp-agent -n 100

# Logs de hoje
sudo journalctl -u whatsapp-agent --since today
```

### 9.2 Comandos úteis

```bash
# Status do serviço
sudo systemctl status whatsapp-agent

# Reiniciar
sudo systemctl restart whatsapp-agent

# Parar
sudo systemctl stop whatsapp-agent

# Iniciar
sudo systemctl start whatsapp-agent

# Recarregar .env sem restart completo (alguns changes)
sudo systemctl reload whatsapp-agent
```

### 9.3 Backup do banco de dados

Se usando PostgreSQL auto-hospedado:

```bash
# Criar backup
sudo -u postgres pg_dump whatsapp_agent > backup_$(date +%Y%m%d).sql

# Restaurar backup
sudo -u postgres psql whatsapp_agent < backup_20241124.sql
```

### 9.4 Atualizar manualmente

```bash
sudo su - whatsapp-agent
cd /opt/whatsapp-agent
git pull origin main
npm ci --production=false
npm run build
npm run db:push
exit

sudo systemctl restart whatsapp-agent
```

---

## 🔒 Parte 10: Segurança e Hardening

### 10.1 Configurar fail2ban para SSH

```bash
sudo nano /etc/fail2ban/jail.local
```

Adicionar:

```ini
[sshd]
enabled = true
maxretry = 3
bantime = 3600
```

```bash
sudo systemctl restart fail2ban
```

### 10.2 Desabilitar login por senha (usar apenas SSH keys)

```bash
sudo nano /etc/ssh/sshd_config
```

Alterar:

```
PasswordAuthentication no
PermitRootLogin no
```

```bash
sudo systemctl restart sshd
```

### 10.3 Configurar rotação de logs

```bash
sudo nano /etc/logrotate.d/whatsapp-agent
```

```
/var/log/whatsapp-agent/*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 whatsapp-agent whatsapp-agent
    sharedscripts
    postrotate
        systemctl reload whatsapp-agent > /dev/null 2>&1 || true
    endscript
}
```

---

## ✅ Checklist Final

- [ ] VPS configurada com Node.js 20
- [ ] PostgreSQL database criado e acessível
- [ ] Arquivo .env configurado com todas as secrets
- [ ] Google Service Account JSON na VPS
- [ ] Código clonado do GitHub
- [ ] Build executado com sucesso (`npm run build`)
- [ ] Migrations rodadas (`npm run db:push`)
- [ ] Systemd service criado e funcionando
- [ ] Nginx configurado como reverse proxy
- [ ] HTTPS configurado (se tiver domínio)
- [ ] GitHub Actions configurado para deploy automático
- [ ] Firewall (ufw) ativo e configurado
- [ ] Fail2ban configurado
- [ ] Backup do banco de dados agendado

---

## 🆘 Troubleshooting

### App não inicia

```bash
# Ver logs detalhados
sudo journalctl -u whatsapp-agent -n 50 --no-pager

# Testar manualmente
sudo su - whatsapp-agent
cd /opt/whatsapp-agent
npm start
```

### Erro de conexão com banco

```bash
# Testar conexão
sudo su - whatsapp-agent
cd /opt/whatsapp-agent
node -e "const { Pool } = require('pg'); const pool = new Pool({ connectionString: process.env.DATABASE_URL }); pool.query('SELECT NOW()', (err, res) => { console.log(err || res.rows); pool.end(); });"
```

### Nginx não funciona

```bash
# Testar configuração
sudo nginx -t

# Ver logs do Nginx
sudo tail -f /var/log/nginx/error.log
```

### Deploy automático falha

- Verificar secrets do GitHub Actions
- Verificar permissões SSH
- Verificar se usuário tem permissão sudo para reiniciar serviço

---

## 📞 Próximos Passos

1. Configurar webhook do Z-API para apontar para: `https://seudominio.com/api/webhook/zapi`
2. Testar envio e recebimento de mensagens
3. Configurar monitoramento (ex: UptimeRobot, Pingdom)
4. Configurar backups automáticos do banco
5. Adicionar alertas (ex: Dead Man's Snitch, PagerDuty)

---

**Deployment completo! 🎉**

Sua aplicação agora está rodando em produção na VPS com deploy automático via GitHub!
