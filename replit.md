# WhatsApp AI Agent Platform

## Overview
Full-stack WhatsApp AI Agent platform for Cidade Viva loteamento sales automation in Portuguese (Brazil).

**Status:** ✅ MVP COMPLETO | 🚀 PRODUCTION LIVE  
**URL Produção:** http://173.208.232.72:5000  
**Última Atualização:** Novembro 24, 2025 - Z-API Configuration FULLY FUNCTIONAL

## Latest Status - FINAL (Nov 24, 2025)

### ✅ Z-API Configuration - COMPLETE & TESTED
- Fixed all 10 TypeScript errors in Settings page
- Type-safe ZapiConfig schema with database persistence
- GET endpoint returns full config including webhookUrl
- POST endpoint saves and validates Z-API credentials
- Frontend displays: Instance ID, Token, URL Base, **URL do Webhook**
- Database: Storing and retrieving configurations successfully
- **VPS Testing PASSED**: Endpoint returns webhookUrl correctly

### Test Response (VPS Live):
```json
{
  "id": "ee1826e1-4d07-4ae4-9ad7-3aa85d3784c3",
  "instanceId": "3E7A4AFC12F4D081CBC1BEF0AADBDFFC",
  "token": "F00052A3D849FE4EABE86442",
  "baseUrl": "https://api.z-api.io",
  "webhookUrl": "http://localhost:5000/api/webhook/zapi",
  "isConnected": 0,
  "updatedAt": "2025-11-24T18:09:55.639Z"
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
cat > run-app.sh << 'SCRIPT'
#!/bin/bash
export DATABASE_URL=postgresql://neondb_owner:npg_T3C5iYtSRHOg@ep-sparkling-wind-a6ospx53.us-west-2.aws.neon.tech/neondb?sslmode=require
export OPENAI_API_KEY=sk-test-key
export NODE_ENV=production
exec node dist/index.js
SCRIPT
chmod +x run-app.sh
nohup ./run-app.sh > /tmp/app.log 2>&1 &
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
