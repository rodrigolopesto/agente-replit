import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Lead/Contact Schema
export const leads = pgTable("leads", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  phoneNumber: text("phone_number").notNull().unique(),
  name: text("name"),
  status: text("status").notNull().default("new"),
  tags: text("tags").array().default(sql`ARRAY[]::text[]`),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertLeadSchema = createInsertSchema(leads).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertLead = z.infer<typeof insertLeadSchema>;
export type Lead = typeof leads.$inferSelect;

// Conversation Schema
export const conversations = pgTable("conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  leadId: varchar("lead_id").notNull().references(() => leads.id),
  status: text("status").notNull().default("active"),
  lastMessageAt: timestamp("last_message_at").notNull().defaultNow(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertConversationSchema = createInsertSchema(conversations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type Conversation = typeof conversations.$inferSelect;

// Message Schema
export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  conversationId: varchar("conversation_id").notNull().references(() => conversations.id),
  direction: text("direction").notNull(),
  content: text("content").notNull(),
  mediaUrl: text("media_url"),
  mediaType: text("media_type"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});

export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;

// Agent Configuration Schema
export const agentConfig = pgTable("agent_config", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  singletonId: integer("singleton_id").notNull().default(1).unique(),
  name: text("name").notNull(),
  personality: text("personality").notNull(),
  tone: text("tone").notNull().default("friendly"),
  knowledgeBase: text("knowledge_base").notNull(),
  responseStyle: text("response_style").notNull().default("detailed"),
  customInstructions: text("custom_instructions"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertAgentConfigSchema = createInsertSchema(agentConfig).omit({
  id: true,
  singletonId: true,
  updatedAt: true,
});

export type InsertAgentConfig = z.infer<typeof insertAgentConfigSchema>;
export type AgentConfig = typeof agentConfig.$inferSelect;

// Z-API Configuration Schema
export const zapiConfig = pgTable("zapi_config", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  singletonId: integer("singleton_id").notNull().default(1).unique(),
  instanceId: text("instance_id").notNull(),
  token: text("token").notNull(),
  clientToken: text("client_token"),
  baseUrl: text("base_url").notNull(),
  webhookUrl: text("webhook_url"),
  isConnected: integer("is_connected").notNull().default(0),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertZapiConfigSchema = createInsertSchema(zapiConfig).omit({
  id: true,
  singletonId: true,
  updatedAt: true,
});

export type InsertZapiConfig = z.infer<typeof insertZapiConfigSchema>;
export type ZapiConfig = typeof zapiConfig.$inferSelect;

// Google Sheets Configuration Schema
export const sheetsConfig = pgTable("sheets_config", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  singletonId: integer("singleton_id").notNull().default(1).unique(),
  spreadsheetId: text("spreadsheet_id").notNull(),
  sheetName: text("sheet_name").notNull(),
  isConnected: integer("is_connected").notNull().default(0),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertSheetsConfigSchema = createInsertSchema(sheetsConfig).omit({
  id: true,
  singletonId: true,
  updatedAt: true,
});

export type InsertSheetsConfig = z.infer<typeof insertSheetsConfigSchema>;
export type SheetsConfig = typeof sheetsConfig.$inferSelect;

// Training Data Schema
export const trainingData = pgTable("training_data", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  category: text("category").notNull(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertTrainingDataSchema = createInsertSchema(trainingData).omit({
  id: true,
  createdAt: true,
});

export type InsertTrainingData = z.infer<typeof insertTrainingDataSchema>;
export type TrainingData = typeof trainingData.$inferSelect;
