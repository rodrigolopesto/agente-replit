# WhatsApp AI Agent Platform

## Overview
Full-stack WhatsApp AI Agent platform for Cidade Viva loteamento sales automation in Portuguese (Brazil).

**Status:** ✅ MVP COMPLETO | 🚀 PRODUCTION LIVE  
**URL Produção:** http://173.208.232.72:5000  
**Repositório:** https://github.com/rodrigolopesto/agente-replit  
**Última Atualização:** Novembro 24, 2025 - Client-Token + Git Deployment FUNCTIONAL

## Latest Status - PRODUCTION DEPLOYED (Nov 24, 2025)

### ✅ GitHub Integration & Deployment - COMPLETE
- GitHub repository configured: https://github.com/rodrigolopesto/agente-replit
- Git deployment workflow established (git pull → npm build → restart)
- VPS successfully pulling code from GitHub main branch
- .gitignore configured to prevent secrets exposure
- Automated deployment ready for future updates

### ✅ Z-API Configuration with Client-Token - COMPLETE & TESTED
- **Client-Token field** added to schema, backend, and frontend
- Database column `client_token` created and tested
- Frontend Settings page displays all 5 fields: Instance ID, Token, **Client-Token**, URL Base, Webhook URL
- POST endpoint saves and validates all credentials including clientToken
- GET endpoint returns full config with clientToken
- **VPS Production Testing PASSED**: All fields working correctly

### Test Response (VPS Production):
```json
{
  "id": "ee1826e1-4d07-4ae4-9ad7-3aa85d3784c3",
  "instanceId": "3E7A4AFC12F4D081CBC1BEF0AADBDFFC",
  "token": "72E99550A0E5769E395E78DB",
  "clientToken": "MEU_CLIENT_TOKEN_TESTE",
  "baseUrl": "https://api.z-api.io",
  "webhookUrl": "http://localhost:5000/api/webhook/zapi",
  "isConnected": 0,
  "updatedAt": "2025-11-24T20:13:54.995Z"
}
```

## System Architecture

### Frontend (React/Vite)
- Settings page: Z-API configuration form with all fields
- Google Sheets configuration interface
- Agent training and personality settings
- Dashboard with lead metrics

### Backend (Express.js)
- `/api/config/zapi` - GET/POST Z-API configuration
- `/api/webhook/zapi` - Webhook receiver for Z-API messages
- `/api/config/sheets` - Google Sheets configuration
- All endpoints with validation and error handling

### Database (PostgreSQL Neon)
- Tables: leads, conversations, messages, zapi_config, sheets_config, agent_config
- Schema synchronized and tested
- Data persistence working correctly

## VPS Deployment

**Server:** Ubuntu 22.04 LTS | 173.208.232.72 | Node.js 20  
**Port:** 5000 (firewall configured)

### Start Command:
```bash
cd /opt/whatsapp-agent
# Ensure .env.production exists with:
# DATABASE_URL=<postgresql connection string>
# OPENAI_API_KEY=<your openai key>
# NODE_ENV=production

source .env.production
nohup node dist/index.js > /tmp/app.log 2>&1 &
```

## User Preferences
- Prefers autonomous solutions without prolonged back-and-forth
- Values direct, focused communication
- Expects code changes to propagate to production smoothly

## Technical Stack
- **Frontend:** React 18 + TypeScript + Vite + shadcn/ui
- **Backend:** Express.js + Drizzle ORM
- **Database:** PostgreSQL (Neon)
- **Routing:** Wouter (client-side)
- **State Management:** TanStack Query v5
- **UI Components:** Radix UI + Tailwind CSS
- **Build:** Vite + esbuild

## Features Implemented
✅ Z-API WhatsApp Integration  
✅ Lead Management System  
✅ Conversation Tracking  
✅ Google Sheets Integration  
✅ AI Agent Configuration  
✅ Settings & Configuration Panel  
✅ Dashboard & Analytics  
✅ Webhook Support  
✅ Message Persistence  
✅ Type-Safe Database Schema  

## Deployment Success Checklist
- ✅ Replit: All tests passing, Z-API config working
- ✅ VPS: Code synchronized, build successful
- ✅ Database: Schema synced with PostgreSQL Neon
- ✅ Frontend: Settings page displays all fields including webhook URL
- ✅ Backend: API endpoints validated and tested
- ✅ Integration: Z-API credentials saved and retrieved successfully
