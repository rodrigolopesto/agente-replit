#!/bin/bash
#
# Script de Deploy Automático - WhatsApp AI Agent
# Execute este script na VPS e ele faz tudo sozinho
#

set -e

echo "🚀 Iniciando deploy automático do WhatsApp AI Agent..."
echo ""

# Cores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Verificar se é root
if [ "$EUID" -ne 0 ]; then
    echo -e "${RED}Execute com sudo: sudo bash deploy-auto.sh${NC}"
    exit 1
fi

echo -e "${GREEN}[1/12]${NC} Atualizando sistema..."
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get upgrade -y -o Dpkg::Options::="--force-confdef" -o Dpkg::Options::="--force-confold"

echo -e "${GREEN}[2/12]${NC} Instalando Node.js 20..."
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt-get install -y nodejs

echo -e "${GREEN}[3/12]${NC} Instalando dependências..."
apt-get install -y git nginx ufw certbot python3-certbot-nginx build-essential

echo -e "${GREEN}[4/12]${NC} Configurando firewall..."
ufw --force enable
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp

echo -e "${GREEN}[5/12]${NC} Criando usuário whatsapp-agent..."
if id "whatsapp-agent" &>/dev/null; then
    echo "Usuário já existe"
else
    useradd -m -s /bin/bash whatsapp-agent
fi

echo -e "${GREEN}[6/12]${NC} Criando diretórios..."
mkdir -p /opt/whatsapp-agent
chown -R whatsapp-agent:whatsapp-agent /opt/whatsapp-agent

echo -e "${GREEN}[7/12]${NC} Clonando repositório..."
if [ -d "/opt/whatsapp-agent/.git" ]; then
    echo "Repositório já existe, atualizando..."
    cd /opt/whatsapp-agent
    sudo -u whatsapp-agent git pull origin main
else
    cd /opt/whatsapp-agent
    sudo -u whatsapp-agent git clone https://github.com/rodrigolopesto/agente-replit.git .
fi

echo -e "${GREEN}[8/12]${NC} Verificando .env..."
if [ ! -f "/opt/whatsapp-agent/.env" ]; then
    echo -e "${YELLOW}Arquivo .env não encontrado!${NC}"
    echo "Criando .env de exemplo..."
    sudo -u whatsapp-agent cp /opt/whatsapp-agent/.env.example /opt/whatsapp-agent/.env
    echo ""
    echo -e "${RED}IMPORTANTE: Edite o arquivo /opt/whatsapp-agent/.env com suas credenciais!${NC}"
    echo "Execute: sudo nano /opt/whatsapp-agent/.env"
    echo ""
    read -p "Pressione Enter depois de configurar o .env..."
fi

echo -e "${GREEN}[9/12]${NC} Instalando dependências npm..."
cd /opt/whatsapp-agent
sudo -u whatsapp-agent npm ci --production=false

echo -e "${GREEN}[10/12]${NC} Build da aplicação..."
sudo -u whatsapp-agent npm run build

echo -e "${GREEN}[11/12]${NC} Configurando systemd service..."
cp /opt/whatsapp-agent/scripts/whatsapp-agent.service /etc/systemd/system/
systemctl daemon-reload
systemctl enable whatsapp-agent
systemctl restart whatsapp-agent

echo -e "${GREEN}[12/12]${NC} Configurando Nginx..."
cp /opt/whatsapp-agent/scripts/nginx-whatsapp-agent.conf /etc/nginx/sites-available/whatsapp-agent
ln -sf /etc/nginx/sites-available/whatsapp-agent /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl restart nginx

echo ""
echo -e "${GREEN}✅ Deploy concluído!${NC}"
echo ""
echo "Status dos serviços:"
systemctl status whatsapp-agent --no-pager -l
echo ""
echo -e "Acesse: ${GREEN}http://173.208.232.72${NC}"
echo ""
echo "Comandos úteis:"
echo "  Ver logs: sudo journalctl -u whatsapp-agent -f"
echo "  Reiniciar: sudo systemctl restart whatsapp-agent"
echo "  Status: sudo systemctl status whatsapp-agent"
