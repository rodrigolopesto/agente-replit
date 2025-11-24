// From blueprint: javascript_database
import {
  leads,
  conversations,
  messages,
  agentConfig,
  zapiConfig,
  sheetsConfig,
  type Lead,
  type InsertLead,
  type Conversation,
  type InsertConversation,
  type Message,
  type InsertMessage,
  type AgentConfig,
  type InsertAgentConfig,
  type ZapiConfig,
  type InsertZapiConfig,
  type SheetsConfig,
  type InsertSheetsConfig,
} from "@shared/schema";
import { db } from "./db";
import { eq, ilike, or, desc, sql } from "drizzle-orm";

export interface IStorage {
  getLeads(filters?: { search?: string; status?: string }): Promise<Lead[]>;
  getLead(id: string): Promise<Lead | undefined>;
  getLeadByPhone(phoneNumber: string): Promise<Lead | undefined>;
  createLead(lead: InsertLead): Promise<Lead>;
  updateLead(id: string, data: Partial<Lead>): Promise<Lead | undefined>;

  getConversations(filters?: { search?: string; status?: string }): Promise<any[]>;
  getConversation(id: string): Promise<any | undefined>;
  getConversationByLeadId(leadId: string): Promise<Conversation | undefined>;
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  updateConversation(id: string, data: Partial<Conversation>): Promise<Conversation | undefined>;

  getMessages(conversationId: string): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;

  getAgentConfig(): Promise<AgentConfig | undefined>;
  upsertAgentConfig(config: InsertAgentConfig): Promise<AgentConfig>;

  getZapiConfig(): Promise<ZapiConfig | undefined>;
  upsertZapiConfig(config: InsertZapiConfig): Promise<ZapiConfig>;

  getSheetsConfig(): Promise<SheetsConfig | undefined>;
  upsertSheetsConfig(config: InsertSheetsConfig): Promise<SheetsConfig>;

  getStats(): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  async getLeads(filters?: { search?: string; status?: string }): Promise<Lead[]> {
    let query = db.select().from(leads).$dynamic();

    if (filters?.search) {
      query = query.where(
        or(
          ilike(leads.name, `%${filters.search}%`),
          ilike(leads.phoneNumber, `%${filters.search}%`)
        )
      );
    }

    if (filters?.status && filters.status !== "all") {
      query = query.where(eq(leads.status, filters.status));
    }

    const result = await query.orderBy(desc(leads.createdAt));
    return result;
  }

  async getLead(id: string): Promise<Lead | undefined> {
    const [lead] = await db.select().from(leads).where(eq(leads.id, id));
    return lead || undefined;
  }

  async getLeadByPhone(phoneNumber: string): Promise<Lead | undefined> {
    const [lead] = await db.select().from(leads).where(eq(leads.phoneNumber, phoneNumber));
    return lead || undefined;
  }

  async createLead(insertLead: InsertLead): Promise<Lead> {
    const [lead] = await db.insert(leads).values(insertLead).returning();
    return lead;
  }

  async updateLead(id: string, data: Partial<Lead>): Promise<Lead | undefined> {
    const [updated] = await db
      .update(leads)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(leads.id, id))
      .returning();
    return updated || undefined;
  }

  async getConversations(filters?: { search?: string; status?: string }): Promise<any[]> {
    let query = db
      .select({
        conversation: conversations,
        lead: leads,
      })
      .from(conversations)
      .innerJoin(leads, eq(conversations.leadId, leads.id))
      .$dynamic();

    if (filters?.status && filters.status !== "all") {
      query = query.where(eq(conversations.status, filters.status));
    }

    const result = await query.orderBy(desc(conversations.lastMessageAt));

    const enriched = await Promise.all(
      result.map(async ({ conversation, lead }) => {
        if (filters?.search) {
          const search = filters.search.toLowerCase();
          if (
            !lead.name?.toLowerCase().includes(search) &&
            !lead.phoneNumber.toLowerCase().includes(search)
          ) {
            return null;
          }
        }

        const msgs = await this.getMessages(conversation.id);
        const lastMsg = msgs[msgs.length - 1];

        return {
          ...conversation,
          leadName: lead.name,
          phoneNumber: lead.phoneNumber,
          lastMessage: lastMsg?.content || "Sem mensagens",
          lastMessageAt: lastMsg?.createdAt || conversation.createdAt,
          unreadCount: 0,
        };
      })
    );

    return enriched.filter((c) => c !== null);
  }

  async getConversation(id: string): Promise<any | undefined> {
    const result = await db
      .select({
        conversation: conversations,
        lead: leads,
      })
      .from(conversations)
      .innerJoin(leads, eq(conversations.leadId, leads.id))
      .where(eq(conversations.id, id));

    if (result.length === 0) return undefined;

    const { conversation, lead } = result[0];

    return {
      ...conversation,
      leadName: lead.name,
      phoneNumber: lead.phoneNumber,
    };
  }

  async getConversationByLeadId(leadId: string): Promise<Conversation | undefined> {
    const [conversation] = await db
      .select()
      .from(conversations)
      .where(eq(conversations.leadId, leadId));
    return conversation || undefined;
  }

  async createConversation(insertConversation: InsertConversation): Promise<Conversation> {
    const [conversation] = await db.insert(conversations).values(insertConversation).returning();
    return conversation;
  }

  async updateConversation(
    id: string,
    data: Partial<Conversation>
  ): Promise<Conversation | undefined> {
    const [updated] = await db
      .update(conversations)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(conversations.id, id))
      .returning();
    return updated || undefined;
  }

  async getMessages(conversationId: string): Promise<Message[]> {
    const result = await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(messages.createdAt);
    return result;
  }

  async getMessageByMetadata(conversationId: string, messageId: string): Promise<Message | undefined> {
    const result = await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, conversationId))
      .then(msgs => msgs.find(m => m.metadata && typeof m.metadata === 'object' && 'messageId' in m.metadata && (m.metadata as any).messageId === messageId));
    return result;
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const [message] = await db.insert(messages).values(insertMessage).returning();
    return message;
  }

  async getAgentConfig(): Promise<AgentConfig | undefined> {
    const [config] = await db.select().from(agentConfig).limit(1);
    return config || undefined;
  }

  async upsertAgentConfig(config: InsertAgentConfig): Promise<AgentConfig> {
    const existing = await this.getAgentConfig();

    if (existing) {
      const [updated] = await db
        .update(agentConfig)
        .set({ ...config, updatedAt: new Date() })
        .where(eq(agentConfig.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(agentConfig).values({ ...config, singletonId: 1 }).returning();
      return created;
    }
  }

  async getZapiConfig(): Promise<ZapiConfig | undefined> {
    const [config] = await db.select().from(zapiConfig).limit(1);
    return config || undefined;
  }

  async upsertZapiConfig(config: InsertZapiConfig): Promise<ZapiConfig> {
    const existing = await this.getZapiConfig();

    if (existing) {
      const [updated] = await db
        .update(zapiConfig)
        .set({ ...config, updatedAt: new Date() })
        .where(eq(zapiConfig.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(zapiConfig).values({ ...config, singletonId: 1 }).returning();
      return created;
    }
  }

  async getSheetsConfig(): Promise<SheetsConfig | undefined> {
    const [config] = await db.select().from(sheetsConfig).limit(1);
    return config || undefined;
  }

  async upsertSheetsConfig(config: InsertSheetsConfig): Promise<SheetsConfig> {
    const existing = await this.getSheetsConfig();

    if (existing) {
      const [updated] = await db
        .update(sheetsConfig)
        .set({ ...config, updatedAt: new Date() })
        .where(eq(sheetsConfig.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(sheetsConfig).values({ ...config, singletonId: 1 }).returning();
      return created;
    }
  }

  async getStats(): Promise<any> {
    const [leadsCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(leads);

    const [activeConvCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(conversations)
      .where(eq(conversations.status, "active"));

    const [totalMessages] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(messages);

    const [outgoingMessages] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(messages)
      .where(eq(messages.direction, "outgoing"));

    const total = totalMessages?.count || 0;
    const outgoing = outgoingMessages?.count || 0;
    const responseRate = total > 0 ? Math.round((outgoing / total) * 100) : 0;

    return {
      totalLeads: leadsCount?.count || 0,
      activeConversations: activeConvCount?.count || 0,
      responseRate,
      avgResponseTime: "2.3min",
    };
  }
}

export const storage = new DatabaseStorage();
