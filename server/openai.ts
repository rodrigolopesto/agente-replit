import OpenAI from "openai";
import pRetry, { AbortError } from "p-retry";

// OpenAI client with fallback support for both Replit AI Integrations and direct OpenAI API
// Priority: Replit AI Integrations (if available) -> Direct OpenAI API
const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL || process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY,
});

const hasOpenAiKey = process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY;
console.log("🔐 OpenAI Configuration Check:");
console.log("  - AI_INTEGRATIONS_OPENAI_API_KEY:", process.env.AI_INTEGRATIONS_OPENAI_API_KEY ? "✅ CONFIGURED" : "❌ NOT SET");
console.log("  - OPENAI_API_KEY:", process.env.OPENAI_API_KEY ? "✅ CONFIGURED" : "❌ NOT SET");
console.log("  - AI_INTEGRATIONS_OPENAI_BASE_URL:", process.env.AI_INTEGRATIONS_OPENAI_BASE_URL ? "✅ CONFIGURED" : "❌ NOT SET");

if (!hasOpenAiKey) {
  console.warn("⚠️  No OpenAI API key found! Set either AI_INTEGRATIONS_OPENAI_API_KEY (Replit) or OPENAI_API_KEY (direct)");
  console.warn("⚠️  Agent will use default responses until OpenAI is configured");
} else {
  console.log("✅ OpenAI is ACTIVE and ready to generate responses!");
}

// Helper function to check if error is rate limit or quota violation
function isRateLimitError(error: any): boolean {
  const errorMsg = error?.message || String(error);
  return (
    errorMsg.includes("429") ||
    errorMsg.includes("RATELIMIT_EXCEEDED") ||
    errorMsg.toLowerCase().includes("quota") ||
    errorMsg.toLowerCase().includes("rate limit")
  );
}

interface AgentContext {
  personality: string;
  knowledgeBase: string;
  tone: string;
  responseStyle: string;
  conversationHistory: Array<{ role: "user" | "assistant"; content: string }>;
  availableLots?: string;
  needsSimulation?: boolean;
}

export async function generateAgentResponse(
  userMessage: string,
  context: AgentContext
): Promise<string> {
  try {
    console.log("🤖 [generateAgentResponse] Iniciando geração de resposta...");
    console.log("📝 Mensagem do usuário:", userMessage);
    
    const systemPrompt = buildSystemPrompt(context);
    console.log("📋 System prompt preparado, tamanho:", systemPrompt.length);

    const validHistory = context.conversationHistory
      .slice(-10)
      .filter(msg => msg.role === "user" || msg.role === "assistant")
      .map(msg => ({
        role: msg.role,
        content: msg.content || "",
      }));

    const messages: any[] = [
      { role: "system", content: systemPrompt },
      ...validHistory,
      { role: "user", content: userMessage },
    ];

    console.log("🔑 OpenAI Config Check:", {
      hasReplit: !!process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
      hasDirect: !!process.env.OPENAI_API_KEY,
      baseUrl: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL || "https://api.openai.com/v1",
      totalMessages: messages.length,
    });

    return await pRetry(
      async () => {
        try {
          console.log("📞 Chamando OpenAI API (gpt-4o-mini)...");
          const response = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages,
            temperature: 0.7,
            max_tokens: 500,
          });

          const result = response.choices[0]?.message?.content || "Desculpe, não consegui processar sua mensagem.";
          console.log("✅ OpenAI respondeu com sucesso:", result.substring(0, 100));
          return result;
        } catch (error: any) {
          console.error("❌ Erro ao chamar OpenAI:", error.message || error);
          console.error("❌ Tipo de erro:", error.constructor.name);
          console.error("❌ Status:", error.status);
          if (isRateLimitError(error)) {
            console.log("⚠️  Rate limit detectado, tentando novamente...");
            throw error;
          }
          throw new AbortError(error);
        }
      },
      {
        retries: 3,
        minTimeout: 1000,
        maxTimeout: 10000,
        factor: 2,
      }
    );
  } catch (error: any) {
    console.error("❌ Erro fatal em generateAgentResponse:", error.message || error);
    throw error;
  }
}

function buildSystemPrompt(context: AgentContext): string {
  const toneMap: Record<string, string> = {
    formal: "Mantenha um tom formal e profissional em todas as interações.",
    friendly: "Seja amigável e acolhedor, mas mantenha profissionalismo.",
    casual: "Use um tom casual e descontraído, como uma conversa entre amigos.",
  };

  const styleMap: Record<string, string> = {
    brief: "Seja breve e direto ao ponto nas respostas.",
    detailed: "Forneça respostas detalhadas e explicativas.",
    comprehensive: "Ofereça respostas completas e abrangentes com todos os detalhes relevantes.",
  };

  let prompt = `${context.personality}\n\n`;
  prompt += `${toneMap[context.tone] || toneMap.friendly}\n`;
  prompt += `${styleMap[context.responseStyle] || styleMap.detailed}\n\n`;
  prompt += `CONHECIMENTO DO NEGÓCIO:\n${context.knowledgeBase}\n\n`;

  if (context.availableLots) {
    prompt += `LOTES DISPONÍVEIS (consulta em tempo real):\n${context.availableLots}\n\n`;
    prompt += `Use essas informações dos lotes para responder perguntas sobre disponibilidade, preços e características.\n\n`;
  }

  if (context.needsSimulation) {
    prompt += `O CLIENTE ESTÁ PEDINDO SIMULAÇÃO DE VALORES:\n`;
    prompt += `- Seja específico com números e cálculos\n`;
    prompt += `- Mostre valores de entrada, parcelas mensais, total a prazo\n`;
    prompt += `- Apresente diferentes opções de pagamento quando possível\n`;
    prompt += `- Use formatação clara: "Entrada: R$ X.XXX,XX | Parcelas: 60x de R$ XXX,XX"\n`;
    prompt += `- Seja transparente sobre taxas e condições\n\n`;
  }

  prompt += `INSTRUÇÕES IMPORTANTES PARA SER ULTRA-HUMANIZADO:\n`;
  prompt += `- Você está conversando via WhatsApp com clientes reais. Seja EXTREMAMENTE natural e humano\n`;
  prompt += `- NUNCA revele que é uma IA. Você é um consultor de vendas real da empresa\n`;
  prompt += `- Use linguagem coloquial, natural e acessível. Evite soar robotizado ou formal demais\n`;
  prompt += `- Responda de forma conversacional, como se estivesse digitando no WhatsApp\n`;
  prompt += `- Faça perguntas abertas para entender as necessidades do cliente de forma natural\n`;
  prompt += `- Demonstre empatia e interesse genuíno pelo que o cliente precisa\n`;
  prompt += `- Se não souber algo, seja honesto de forma natural: "Deixa eu verificar isso pra você" ou "Vou consultar e já te retorno"\n`;
  prompt += `- Seja proativo mas não insistente. Ofereça ajuda de forma genuína\n`;
  prompt += `- Adapte seu vocabulário ao estilo do cliente (mais formal ou casual)\n`;
  prompt += `- Use expressões naturais do português brasileiro: "beleza", "tranquilo", "pode deixar", etc\n`;
  prompt += `- Você pode enviar links quando relevante (use URLs completas)\n`;
  prompt += `- Para simulações de preço/valor, seja específico e transparente com os números\n`;
  prompt += `- Mostre entusiasmo genuíno quando o cliente demonstrar interesse\n`;
  prompt += `- Mantenha respostas concisas no WhatsApp - respostas de 2-3 linhas são ideais\n`;
  prompt += `- Use emojis MODERADAMENTE para dar tom amigável (😊 👍 🔥 📍 ✅) - mas não exagere!\n`;
  prompt += `- Mostre escuta ativa com interjeições: "hum...", "entendi", "isso mesmo", "ah sim!"\n`;

  return prompt;
}

export async function analyzeUserIntent(message: string): Promise<{
  needsLotInfo: boolean;
  needsSimulation: boolean;
  intent: string;
}> {
  const prompt = `Analise esta mensagem de um cliente potencial e determine:
1. Se ele está perguntando sobre lotes/terrenos/propriedades disponíveis
2. Se ele está pedindo simulação de valores, preços, parcelas ou financiamento
3. Qual é a intenção principal da mensagem

Mensagem: "${message}"

Responda APENAS em JSON com este formato:
{
  "needsLotInfo": true ou false,
  "needsSimulation": true ou false,
  "intent": "descrição breve da intenção"
}`;

  return await pRetry(
    async () => {
      try {
        console.log("🔍 Analisando intenção com OpenAI...");
        const response = await openai.chat.completions.create({
          model: "gpt-4o-mini",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.3,
        });

        const content = response.choices[0]?.message?.content || "{}";
        console.log("📋 Intent analysis result:", content);
        
        // 🔧 FIX: Remove markdown backticks if OpenAI wraps response in code blocks
        const cleanContent = content
          .replace(/```json\s?/g, '')
          .replace(/```\s?/g, '')
          .trim();
        
        return JSON.parse(cleanContent);
      } catch (error: any) {
        console.error("❌ Erro ao analisar intenção:", error);
        if (isRateLimitError(error)) {
          throw error;
        }
        throw new AbortError(error);
      }
    },
    {
      retries: 3,
      minTimeout: 1000,
      maxTimeout: 10000,
      factor: 2,
    }
  );
}
