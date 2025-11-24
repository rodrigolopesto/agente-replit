import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { MessageSquare, Table2, Check, X, Save } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ZapiConfig } from "@shared/schema";

interface SheetsConfigType {
  spreadsheetId: string;
  sheetName: string;
  isConnected?: number;
}

export default function Settings() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("zapi");

  const { data: zapiConfig, isLoading: zapiLoading } = useQuery<ZapiConfig>({
    queryKey: ["/api/config/zapi"],
  });

  const { data: sheetsConfig, isLoading: sheetsLoading } = useQuery<SheetsConfigType>({
    queryKey: ["/api/config/sheets"],
  });

  const [instanceId, setInstanceId] = useState("");
  const [token, setToken] = useState("");
  const [clientToken, setClientToken] = useState("");
  const [baseUrl, setBaseUrl] = useState("https://api.z-api.io");

  const [spreadsheetId, setSpreadsheetId] = useState("12EXjr6W9x9s0B69x3gbR18D4x0T0ifjlmKTdFn42IVg");
  const [sheetName, setSheetName] = useState("pagina 1");

  useEffect(() => {
    if (zapiConfig) {
      setInstanceId(zapiConfig?.instanceId || "");
      setToken(zapiConfig?.token || "");
      setClientToken(zapiConfig?.clientToken || "");
      setBaseUrl(zapiConfig?.baseUrl || "https://api.z-api.io");
    }
  }, [zapiConfig]);

  useEffect(() => {
    if (sheetsConfig) {
      setSpreadsheetId(sheetsConfig?.spreadsheetId || "12EXjr6W9x9s0B69x3gbR18D4x0T0ifjlmKTdFn42IVg");
      setSheetName(sheetsConfig?.sheetName || "pagina 1");
    }
  }, [sheetsConfig]);

  const saveZapiMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/config/zapi", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/config/zapi"] });
      toast({
        title: "Z-API configurado!",
        description: "As configurações da Z-API foram salvas com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar as configurações da Z-API.",
        variant: "destructive",
      });
    },
  });

  const saveSheetsMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/config/sheets", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/config/sheets"] });
      toast({
        title: "Google Sheets configurado!",
        description: "As configurações do Google Sheets foram salvas com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar as configurações do Google Sheets.",
        variant: "destructive",
      });
    },
  });

  const handleSaveZapi = () => {
    saveZapiMutation.mutate({
      instanceId,
      token,
      clientToken,
      baseUrl,
    });
  };

  const handleSaveSheets = () => {
    saveSheetsMutation.mutate({
      spreadsheetId,
      sheetName,
    });
  };

  if (zapiLoading || sheetsLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-semibold mb-2">Configurações</h1>
        <p className="text-muted-foreground">
          Configure as integrações e conexões do sistema
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="zapi" data-testid="tab-zapi">
            <MessageSquare className="h-4 w-4 mr-2" />
            Z-API (WhatsApp)
          </TabsTrigger>
          <TabsTrigger value="sheets" data-testid="tab-sheets">
            <Table2 className="h-4 w-4 mr-2" />
            Google Sheets
          </TabsTrigger>
        </TabsList>

        <TabsContent value="zapi" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Configuração da Z-API</CardTitle>
                  <CardDescription>
                    Conecte sua instância do WhatsApp via Z-API
                  </CardDescription>
                </div>
                {zapiConfig?.isConnected ? (
                  <Badge variant="default" className="gap-1">
                    <Check className="h-3 w-3" />
                    Conectado
                  </Badge>
                ) : (
                  <Badge variant="destructive" className="gap-1">
                    <X className="h-3 w-3" />
                    Desconectado
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="instance-id">Instance ID</Label>
                <Input
                  id="instance-id"
                  placeholder="Digite o Instance ID da Z-API"
                  value={instanceId}
                  onChange={(e) => setInstanceId(e.target.value)}
                  data-testid="input-instance-id"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="token">Token</Label>
                <Input
                  id="token"
                  type="password"
                  placeholder="Digite o Token da Z-API"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  data-testid="input-token"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="client-token">Client-Token</Label>
                <Input
                  id="client-token"
                  type="password"
                  placeholder="Digite o Client-Token da Z-API"
                  value={clientToken}
                  onChange={(e) => setClientToken(e.target.value)}
                  data-testid="input-client-token"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="base-url">URL Base</Label>
                <Input
                  id="base-url"
                  placeholder="https://api.z-api.io"
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  data-testid="input-base-url"
                />
              </div>

              {zapiConfig?.webhookUrl && (
                <div className="space-y-2">
                  <Label>URL do Webhook</Label>
                  <div className="flex gap-2">
                    <Input
                      value={zapiConfig.webhookUrl}
                      readOnly
                      className="font-mono text-sm"
                    />
                    <Button
                      variant="outline"
                      onClick={() => {
                        if (zapiConfig?.webhookUrl) {
                          navigator.clipboard.writeText(zapiConfig.webhookUrl);
                          toast({
                            title: "Copiado!",
                            description: "URL do webhook copiada para a área de transferência",
                          });
                        }
                      }}
                    >
                      Copiar
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Configure este webhook na Z-API para receber mensagens
                  </p>
                </div>
              )}

              <Button
                onClick={handleSaveZapi}
                disabled={saveZapiMutation.isPending}
                data-testid="button-save-zapi"
              >
                <Save className="h-4 w-4 mr-2" />
                {saveZapiMutation.isPending ? "Salvando..." : "Salvar Configuração"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sheets" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Configuração do Google Sheets</CardTitle>
                  <CardDescription>
                    Configure a planilha com os lotes disponíveis
                  </CardDescription>
                </div>
                {sheetsConfig?.isConnected ? (
                  <Badge variant="default" className="gap-1">
                    <Check className="h-3 w-3" />
                    Conectado
                  </Badge>
                ) : (
                  <Badge variant="destructive" className="gap-1">
                    <X className="h-3 w-3" />
                    Desconectado
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="spreadsheet-id">ID da Planilha</Label>
                <Input
                  id="spreadsheet-id"
                  placeholder="Cole o ID da planilha do Google Sheets"
                  value={spreadsheetId}
                  onChange={(e) => setSpreadsheetId(e.target.value)}
                  data-testid="input-spreadsheet-id"
                  className="font-mono"
                />
                <p className="text-xs text-muted-foreground">
                  O ID está na URL: docs.google.com/spreadsheets/d/<strong>ID_AQUI</strong>/edit
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="sheet-name">Nome da Aba</Label>
                <Input
                  id="sheet-name"
                  placeholder="Ex: Lotes, Sheet1, pagina 1"
                  value={sheetName}
                  onChange={(e) => setSheetName(e.target.value)}
                  data-testid="input-sheet-name"
                />
              </div>

              <Button
                onClick={handleSaveSheets}
                disabled={saveSheetsMutation.isPending}
                data-testid="button-save-sheets"
              >
                <Save className="h-4 w-4 mr-2" />
                {saveSheetsMutation.isPending ? "Salvando..." : "Salvar Configuração"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
