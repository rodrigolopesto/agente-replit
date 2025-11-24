#!/bin/bash
#
# Script de setup inicial da VPS para WhatsApp AI Agent
# Execute como root ou com sudo
#

set -e

echo "🚀 WhatsApp AI Agent - VPS Setup Script"
echo "========================================"

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Funções auxiliares
info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1"
    exit 1
}

# Verificar se é root
if [ "$EUID" -ne 0 ]; then
    error "Por favor, execute como root ou com sudo"
fi

info "1/10 - Atualizando sistema..."
apt update && apt upgrade -y

info "2/10 - Instalando dependências essenciais..."
apt install -y git curl wget build-essential ufw fail2ban nginx certbot python3-certbot-nginx

info "3/10 - Configurando firewall..."
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
echo "y" | ufw enable

info "4/10 - Instalando Node.js 20 LTS..."
# Instalar nvm para usuário whatsapp-agent (será criado)
# Por enquanto, usar NodeSource
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# Verificar instalação
node --version
npm --version

info "5/10 - Criando usuário whatsapp-agent..."
if id "whatsapp-agent" &>/dev/null; then
    warn "Usuário whatsapp-agent já existe"
else
    useradd -m -s /bin/bash whatsapp-agent
    info "Usuário whatsapp-agent criado"
fi

info "6/10 - Criando diretório da aplicação..."
mkdir -p /opt/whatsapp-agent
chown whatsapp-agent:whatsapp-agent /opt/whatsapp-agent

info "7/10 - Configurando Fail2Ban..."
cat > /etc/fail2ban/jail.local << 'EOF'
[DEFAULT]
bantime = 3600
findtime = 600
maxretry = 3

[sshd]
enabled = true
port = 22
logpath = /var/log/auth.log
EOF

systemctl enable fail2ban
systemctl restart fail2ban

info "8/10 - Configurando limite de rate no Nginx..."
# Será configurado no arquivo do site específico

info "9/10 - Gerando chave SSH para deploy..."
sudo -u whatsapp-agent bash << 'EOF'
mkdir -p ~/.ssh
chmod 700 ~/.ssh
ssh-keygen -t ed25519 -C "deploy@vps" -f ~/.ssh/github_deploy -N ""
echo ""
echo "======================================"
echo "Chave pública SSH para GitHub Deploy Key:"
echo "======================================"
cat ~/.ssh/github_deploy.pub
echo ""
echo "======================================"
echo "Adicione esta chave ao GitHub: Settings > Deploy keys > Add deploy key"
echo "======================================"
EOF

info "10/10 - Setup inicial completo!"
echo ""
echo "Próximos passos:"
echo "1. Adicionar a chave SSH acima ao GitHub (Deploy Keys)"
echo "2. Criar arquivo .env em /opt/whatsapp-agent/"
echo "3. Configurar PostgreSQL (recomendado: usar serviço gerenciado)"
echo "4. Clonar repositório"
echo "5. Configurar systemd service"
echo "6. Configurar Nginx"
echo ""
echo "Consulte DEPLOYMENT.md para instruções detalhadas!"
