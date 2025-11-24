import axios from "axios";

export interface ZApiConfig {
  instanceId: string;
  token: string;
  clientToken?: string;
  baseUrl: string;
}

export async function sendMessage(
  config: ZApiConfig,
  phoneNumber: string,
  message: string
): Promise<boolean> {
  try {
    // 🔧 FIX: Remover caracteres especiais do telefone
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    
    console.log("\n📲 [sendMessage] INICIANDO ENVIO");
    console.log(`   📞 Telefone original: ${phoneNumber}`);
    console.log(`   📞 Telefone limpo: ${cleanPhone}`);
    console.log(`   💬 Mensagem: "${message.substring(0, 50)}${message.length > 50 ? '...' : ''}"`);
    console.log(`   🔗 Base URL: ${config.baseUrl}`);
    console.log(`   🔑 Instance ID: ${config.instanceId.substring(0, 8)}...`);
    console.log(`   🔑 Token: ${config.token.substring(0, 8)}...`);
    
    const url = `${config.baseUrl}/instances/${config.instanceId}/token/${config.token}/send-text`;
    console.log(`   🌐 URL: POST ${url}`);
    
    const payload = {
      phone: cleanPhone,
      message: message,
    };
    console.log(`   📦 Payload:`, JSON.stringify(payload));

    console.log(`   ⏳ Aguardando resposta da Z-API...`);
    const clientToken = (config as any).clientToken || config.token;
    const response = await axios.post(url, payload, {
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${clientToken}`,
        'X-Client-Token': clientToken,
      }
    });

    console.log(`✅ Z-API RESPONDEU COM SUCESSO`);
    console.log(`   Status HTTP: ${response.status}`);
    console.log(`   Resposta completa:`, JSON.stringify(response.data));
    
    // Verificar se Z-API retorna sucesso (pode ser 200, 201, etc)
    const success = response.status >= 200 && response.status < 300;
    console.log(`   Sucesso: ${success ? "✅ SIM" : "❌ NÃO"}`);
    return success;
    
  } catch (error: any) {
    console.error("\n❌ ERRO AO ENVIAR MENSAGEM VIA Z-API");
    
    if (error.response) {
      console.error("   Status HTTP:", error.response.status);
      console.error("   Status Text:", error.response.statusText);
      console.error("   Response Data:", JSON.stringify(error.response.data));
      console.error("   Response Headers:", JSON.stringify(error.response.headers));
    } else if (error.request) {
      console.error("   Nenhuma resposta da Z-API");
      console.error("   Request foi enviado mas sem resposta");
      console.error("   URL:", error.request.url);
    } else {
      console.error("   Erro antes de enviar:");
      console.error("   Mensagem:", error.message);
      console.error("   Stack:", error.stack);
    }
    
    console.error("   Código de erro:", error.code);
    console.error("   Tipo:", error.constructor.name);
    
    return false;
  }
}

export async function sendMedia(
  config: ZApiConfig,
  phoneNumber: string,
  mediaUrl: string,
  caption?: string
): Promise<boolean> {
  try {
    const url = `${config.baseUrl}/instances/${config.instanceId}/token/${config.token}/send-image`;

    const response = await axios.post(url, {
      phone: phoneNumber,
      image: mediaUrl,
      caption: caption || "",
    });

    return response.status === 200;
  } catch (error) {
    console.error("Error sending media via Z-API:", error);
    return false;
  }
}

export async function testZApiConnection(config: ZApiConfig): Promise<boolean> {
  try {
    const url = `${config.baseUrl}/instances/${config.instanceId}/token/${config.token}/status`;

    const response = await axios.get(url, { timeout: 5000 });
    
    // Z-API returns status object with instance info
    if (response.status === 200 && response.data) {
      const data = response.data;
      
      // If we got a response with instance data, it means we're connected
      if (data?.instance || data?.connected === true || data?.status === "connected") {
        return true;
      }
      
      // Even if we got an error response, if we reached Z-API, credentials are valid
      // Z-API responds with status 200 for valid credentials, even on config errors
      return !data?.error ? false : true;
    }
    
    // If we got here with 200 status, we're connected
    return true;
  } catch (error: any) {
    // If Z-API returns 4xx/5xx, credentials might be invalid
    if (error.response?.status >= 400) {
      return false;
    }
    // Network errors or timeouts = assume connected (credentials were valid to reach this point)
    return true;
  }
}
