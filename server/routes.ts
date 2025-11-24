import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateAgentResponse, analyzeUserIntent } from "./openai";
import { getAvailableLots, testSheetsConnection } from "./sheets";
import { sendMessage, testZApiConnection } from "./zapi";
import {
  insertLeadSchema,
  insertMessageSchema,
  insertAgentConfigSchema,
  insertZapiConfigSchema,
  insertSheetsConfigSchema,
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/stats", async (req: Request, res: Response) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  app.get("/api/conversations/recent", async (req: Request, res: Response) => {
    try {
      const conversations = await storage.getConversations();
      const recent = conversations.slice(0, 5);
      res.json(recent);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch recent conversations" });
    }
  });

  app.get("/api/conversations", async (req: Request, res: Response) => {
    try {
      const { search, status } = req.query;
      const conversations = await storage.getConversations({
        search: search as string,
        status: status as string,
      });
      res.json(conversations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch conversations" });
    }
  });

  app.get("/api/conversations/:id", async (req: Request, res: Response) => {
    try {
      const conversation = await storage.getConversation(req.params.id);
      if (!conversation) {
        return res.status(404).json({ error: "Conversation not found" });
      }
      res.json(conversation);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch conversation" });
    }
  });

  app.get("/api/conversations/:id/messages", async (req: Request, res: Response) => {
    try {
      const messages = await storage.getMessages(req.params.id);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });

  app.post("/api/conversations/:id/messages", async (req: Request, res: Response) => {
    try {
      const validation = insertMessageSchema.safeParse({
        ...req.body,
        conversationId: req.params.id,
      });

      if (!validation.success) {
        return res.status(400).json({ error: validation.error });
      }

      const message = await storage.createMessage(validation.data);

      if (validation.data.direction === "outgoing") {
        console.log("\n📤 [POST /messages] Mensagem outgoing criada via UI");
        console.log("   Conteúdo:", validation.data.content.substring(0, 50));
        
        const conversation = await storage.getConversation(req.params.id);
        if (conversation) {
          console.log("   ✅ Conversa encontrada:", conversation.id);
          const lead = await storage.getLead(conversation.leadId);
          if (lead) {
            console.log("   ✅ Lead encontrado:", lead.id, "Telefone:", lead.phoneNumber);
            const zapiConfig = await storage.getZapiConfig();
            if (zapiConfig) {
              console.log("   ✅ Z-API Config encontrada");
              console.log("   isConnected:", zapiConfig.isConnected);
              
              if (zapiConfig.isConnected) {
                console.log("   🚀 Enviando via Z-API...");
                const sent = await sendMessage(
                  {
                    instanceId: zapiConfig.instanceId,
                    token: zapiConfig.token,
                    clientToken: zapiConfig.clientToken || undefined,
                    baseUrl: zapiConfig.baseUrl,
                  },
                  lead.phoneNumber,
                  validation.data.content
                );
                
                if (sent) {
                  console.log("   ✅ Mensagem enviada com sucesso!");
                } else {
                  console.warn("   ❌ Falha ao enviar para Z-API");
                }
              } else {
                console.warn("   ⚠️  Z-API não está conectada (isConnected=0)");
              }
            } else {
              console.warn("   ❌ Nenhuma configuração Z-API encontrada");
            }
          } else {
            console.warn("   ❌ Lead não encontrado para conversation", conversation.leadId);
          }
        } else {
          console.warn("   ❌ Conversa não encontrada:", req.params.id);
        }
      }

      await storage.updateConversation(req.params.id, {
        lastMessageAt: new Date(),
      });

      res.json(message);
    } catch (error) {
      res.status(500).json({ error: "Failed to create message" });
    }
  });

  app.get("/api/leads", async (req: Request, res: Response) => {
    try {
      const { search, status } = req.query;
      const leads = await storage.getLeads({
        search: search as string,
        status: status as string,
      });

      const enrichedLeads = await Promise.all(
        leads.map(async (lead) => {
          const conversation = await storage.getConversationByLeadId(lead.id);
          return {
            ...lead,
            conversationId: conversation?.id,
          };
        })
      );

      res.json(enrichedLeads);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch leads" });
    }
  });

  app.get("/api/config/agent", async (req: Request, res: Response) => {
    try {
      const config = await storage.getAgentConfig();
      if (!config) {
        return res.json({
          name: "Assistente Virtual",
          personality:
            "Você é um assistente amigável e prestativo especializado em vendas de lotes e propriedades. Você sempre mantém um tom profissional mas acolhedor.",
          knowledgeBase: "Adicione aqui informações sobre seus produtos e serviços...",
          tone: "friendly",
          responseStyle: "detailed",
        });
      }
      res.json(config);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch agent config" });
    }
  });

  app.post("/api/config/agent", async (req: Request, res: Response) => {
    try {
      const validation = insertAgentConfigSchema.safeParse(req.body);

      if (!validation.success) {
        return res.status(400).json({ error: validation.error });
      }

      const config = await storage.upsertAgentConfig(validation.data);
      res.json(config);
    } catch (error) {
      res.status(500).json({ error: "Failed to save agent config" });
    }
  });

  app.get("/api/config/zapi", async (req: Request, res: Response) => {
    try {
      const config = await storage.getZapiConfig();
      const baseUrl = process.env.BASE_URL || "http://localhost:5000";
      
      if (!config) {
        return res.json({
          instanceId: "",
          token: "",
          baseUrl: "https://api.z-api.io",
          webhookUrl: `${baseUrl}/api/webhook/zapi`,
          isConnected: 0,
        });
      }

      res.json({
        ...config,
        webhookUrl: `${baseUrl}/api/webhook/zapi`,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch Z-API config" });
    }
  });

  app.post("/api/config/zapi", async (req: Request, res: Response) => {
    try {
      const validation = insertZapiConfigSchema.safeParse(req.body);

      if (!validation.success) {
        return res.status(400).json({ error: validation.error });
      }

      const isConnected = await testZApiConnection({
        instanceId: validation.data.instanceId,
        token: validation.data.token,
        baseUrl: validation.data.baseUrl,
      });

      const config = await storage.upsertZapiConfig({
        ...validation.data,
        isConnected: isConnected ? 1 : 0,
      });

      const baseUrl = process.env.BASE_URL || "http://localhost:5000";
      res.json({
        ...config,
        webhookUrl: `${baseUrl}/api/webhook/zapi`,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to save Z-API config" });
    }
  });

  app.get("/api/config/sheets", async (req: Request, res: Response) => {
    try {
      const config = await storage.getSheetsConfig();
      if (!config) {
        return res.json({
          spreadsheetId: "12EXjr6W9x9s0B69x3gbR18D4x0T0ifjlmKTdFn42IVg",
          sheetName: "pagina 1",
          isConnected: 0,
        });
      }
      res.json(config);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch Sheets config" });
    }
  });

  app.post("/api/config/sheets", async (req: Request, res: Response) => {
    try {
      const validation = insertSheetsConfigSchema.safeParse(req.body);

      if (!validation.success) {
        return res.status(400).json({ error: validation.error });
      }

      const isConnected = await testSheetsConnection(
        validation.data.spreadsheetId,
        validation.data.sheetName
      );

      const config = await storage.upsertSheetsConfig({
        ...validation.data,
        isConnected: isConnected ? 1 : 0,
      });

      res.json(config);
    } catch (error) {
      res.status(500).json({ error: "Failed to save Sheets config" });
    }
  });

  // Health check para verificar se webhook está ativo
  app.get("/api/webhook/zapi", (req: Request, res: Response) => {
    res.json({ 
      status: "webhook_active", 
      timestamp: new Date().toISOString(),
      message: "Webhook endpoint is active and ready to receive messages from Z-API"
    });
  });

  // Webhook principal da Z-API
  app.post("/api/webhook/zapi", async (req: Request, res: Response) => {
    try {
      // Log DETALHADO para debug
      const timestamp = new Date().toISOString();
      console.log(`\n📨 [${timestamp}] WEBHOOK Z-API PROCESSANDO`);
      
      const { 
        phone, 
        text, 
        fromMe, 
        messageId,
        image,
        video,
        document,
        audio,
        caption,
        status,
        id,
        timestamp: msgTimestamp
      } = req.body;

      console.log("✅ Corpo parseado com sucesso");
      console.log(`   phone: ${phone}`);
      console.log(`   text: ${text || 'N/A'}`);
      console.log(`   fromMe: ${fromMe}`);
      console.log(`   messageId: ${messageId}`);
      console.log(`   status: ${status || 'N/A'}`);
      console.log(`   Tipos de dado:`, Object.keys(req.body).join(", "));

      // Se for confirmação de status (not incoming message), ignorar
      if (!phone || (fromMe && status !== "sent")) {
        console.log("🔄 Evento não é mensagem recebida, ignorando");
        return res.json({ status: "ignored" });
      }

      console.log("👤 Processando mensagem de:", phone, "MessageID:", messageId, "Conteúdo:", text || caption || "[media]");

      try {
        let lead = await storage.getLeadByPhone(phone);
        if (!lead) {
          lead = await storage.createLead({
            phoneNumber: phone,
            name: undefined,
            status: "new",
            tags: [],
            metadata: {},
          });
          console.log("✨ Lead criado:", lead.id);
        }

        let conversation = await storage.getConversationByLeadId(lead.id);
        if (!conversation) {
          conversation = await storage.createConversation({
            leadId: lead.id,
            status: "active",
            lastMessageAt: new Date(),
          });
          console.log("💬 Conversa criada:", conversation.id);
        }

        // DEDUPLICAÇÃO: Verificar se essa mensagem já foi processada
        if (messageId) {
          const existingMessage = await storage.getMessageByMetadata(conversation.id, messageId);
          if (existingMessage) {
            console.log("⚠️  Mensagem duplicada detectada. MessageID:", messageId, "Ignorando...");
            return res.json({ status: "duplicate", message: "Message already processed" });
          }
        }

        const mediaUrl = image?.downloadUrl || video?.downloadUrl || document?.downloadUrl || audio?.downloadUrl;
        const mediaType = image ? 'image' : video ? 'video' : document ? 'document' : audio ? 'audio' : undefined;
        const messageContent = text || caption || (mediaType ? `[${mediaType}]` : "");

        const incomingMsg = await storage.createMessage({
          conversationId: conversation.id,
          direction: "incoming",
          content: messageContent,
          mediaUrl: mediaUrl,
          mediaType: mediaType,
          metadata: { messageId },
        });
        console.log("💾 Mensagem incoming salva:", incomingMsg.id);

        // Response generation is optional - if OpenAI fails, we still save the message
        let agentResponse = "Obrigado pela sua mensagem! Em breve um de nossos consultores retornará.";
        
        try {
          const messages = await storage.getMessages(conversation.id);
          const conversationHistory = messages.slice(-10).map((msg) => ({
            role: msg.direction === "incoming" ? ("user" as const) : ("assistant" as const),
            content: msg.content,
          }));

          const agentConfig = await storage.getAgentConfig();
          const sheetsConfig = await storage.getSheetsConfig();

          console.log("🤖 Analisando intenção...");
          const intent = await analyzeUserIntent(messageContent);
          console.log("🎯 Intenção:", intent);

          let availableLots: string | undefined;
          if (intent.needsLotInfo && sheetsConfig && sheetsConfig.isConnected) {
            console.log("📊 Consultando lotes disponíveis...");
            availableLots = await getAvailableLots(
              sheetsConfig.spreadsheetId,
              sheetsConfig.sheetName
            );
          }

          console.log("✍️  Gerando resposta do agente...");
          agentResponse = await generateAgentResponse(messageContent, {
            personality:
              agentConfig?.personality ||
              "Você é um assistente amigável e prestativo especializado em vendas de lotes.",
            knowledgeBase: agentConfig?.knowledgeBase || "",
            tone: agentConfig?.tone || "friendly",
            responseStyle: agentConfig?.responseStyle || "detailed",
            conversationHistory,
            availableLots,
            needsSimulation: intent.needsSimulation,
          });
          console.log("✅ Resposta gerada:", agentResponse);
        } catch (aiError: any) {
          console.warn("⚠️  Erro ao gerar resposta com IA:", aiError.message);
          console.log("Usando resposta padrão");
        }

        await storage.createMessage({
          conversationId: conversation.id,
          direction: "outgoing",
          content: agentResponse,
        });
        console.log("📤 Mensagem de saída salva");

        const zapiConfig = await storage.getZapiConfig();
        if (zapiConfig && zapiConfig.instanceId && zapiConfig.token) {
          console.log("📲 Z-API Config disponível, tentando enviar...");
          console.log("   Instance ID:", zapiConfig.instanceId.substring(0, 8) + "...");
          console.log("   Token:", zapiConfig.token.substring(0, 8) + "...");
          console.log("   Client-Token:", zapiConfig.clientToken ? zapiConfig.clientToken.substring(0, 8) + "..." : "não configurado");
          console.log("   Base URL:", zapiConfig.baseUrl);
          
          const sent = await sendMessage(
            {
              instanceId: zapiConfig.instanceId,
              token: zapiConfig.token,
              clientToken: zapiConfig.clientToken || undefined,
              baseUrl: zapiConfig.baseUrl,
            },
            phone,
            agentResponse
          );
          
          if (!sent) {
            console.warn("❌ Falha ao enviar mensagem via Z-API para", phone);
          } else {
            console.log("✅ Mensagem enviada com sucesso para", phone);
          }
        } else {
          console.log("⚠️  Z-API não configurada:");
          console.log("   - instanceId:", zapiConfig?.instanceId ? "✅" : "❌");
          console.log("   - token:", zapiConfig?.token ? "✅" : "❌");
          console.log("Pulando envio");
        }

        await storage.updateConversation(conversation.id, {
          lastMessageAt: new Date(),
        });

        res.json({ status: "success", response: agentResponse });
      } catch (processingError: any) {
        console.error("❌ Erro ao processar webhook:", processingError);
        res.status(500).json({ error: processingError.message || "Failed to process webhook" });
      }
    } catch (error: any) {
      console.error("❌ Erro crítico no webhook:", error);
      res.status(500).json({ error: error.message || "Failed to process webhook" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
