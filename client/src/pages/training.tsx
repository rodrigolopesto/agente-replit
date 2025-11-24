import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Brain, BookOpen, MessageCircle, Save } from "lucide-react";
import { Slider } from "@/components/ui/slider";

export default function Training() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("personality");

  const { data: agentConfig, isLoading } = useQuery({
    queryKey: ["/api/config/agent"],
  });

  const [name, setName] = useState("");
  const [personality, setPersonality] = useState("");
  const [knowledgeBase, setKnowledgeBase] = useState("");
  const [tone, setTone] = useState("friendly");
  const [responseStyle, setResponseStyle] = useState("detailed");

  useEffect(() => {
    if (agentConfig) {
      setName(agentConfig.name || "");
      setPersonality(agentConfig.personality || "");
      setKnowledgeBase(agentConfig.knowledgeBase || "");
      setTone(agentConfig.tone || "friendly");
      setResponseStyle(agentConfig.responseStyle || "detailed");
    }
  }, [agentConfig]);

  const saveMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/config/agent", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/config/agent"] });
      toast({
        title: "Configuração salva!",
        description: "As configurações do agente foram atualizadas com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar as configurações. Tente novamente.",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    saveMutation.mutate({
      name,
      personality,
      knowledgeBase,
      tone,
      responseStyle,
    });
  };

  if (isLoading) {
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
        <h1 className="text-3xl font-semibold mb-2">Treinamento do Agente</h1>
        <p className="text-muted-foreground">
          Configure a personalidade, conhecimento e comportamento do seu agente de IA
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3 lg:w-auto">
          <TabsTrigger value="personality" data-testid="tab-personality">
            <Brain className="h-4 w-4 mr-2" />
            Personalidade
          </TabsTrigger>
          <TabsTrigger value="knowledge" data-testid="tab-knowledge">
            <BookOpen className="h-4 w-4 mr-2" />
            Conhecimento
          </TabsTrigger>
          <TabsTrigger value="examples" data-testid="tab-examples">
            <MessageCircle className="h-4 w-4 mr-2" />
            Exemplos
          </TabsTrigger>
        </TabsList>

        <TabsContent value="personality" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Configuração de Personalidade</CardTitle>
              <CardDescription>
                Defina como seu agente se comporta e se comunica
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="agent-name">Nome do Agente</Label>
                <Input
                  id="agent-name"
                  placeholder="Ex: Maria, Assistente Virtual"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  data-testid="input-agent-name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="personality">Personalidade e Comportamento</Label>
                <Textarea
                  id="personality"
                  placeholder="Descreva a personalidade do agente... Ex: Você é um assistente amigável e prestativo, especializado em vendas de lotes. Você sempre mantém um tom profissional mas acolhedor..."
                  value={personality}
                  onChange={(e) => setPersonality(e.target.value)}
                  rows={8}
                  data-testid="textarea-personality"
                />
                <p className="text-xs text-muted-foreground">
                  Descreva detalhadamente como o agente deve se comportar e responder
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Tom de Voz</Label>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-muted-foreground">Formal</span>
                    <Slider
                      value={[tone === "formal" ? 0 : tone === "friendly" ? 50 : 100]}
                      onValueChange={(val) => {
                        if (val[0] < 33) setTone("formal");
                        else if (val[0] < 66) setTone("friendly");
                        else setTone("casual");
                      }}
                      max={100}
                      step={1}
                      className="flex-1"
                    />
                    <span className="text-sm text-muted-foreground">Casual</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Atualmente: <span className="font-medium capitalize">{tone}</span>
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>Estilo de Resposta</Label>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-muted-foreground">Breve</span>
                    <Slider
                      value={[responseStyle === "brief" ? 0 : responseStyle === "detailed" ? 50 : 100]}
                      onValueChange={(val) => {
                        if (val[0] < 33) setResponseStyle("brief");
                        else if (val[0] < 66) setResponseStyle("detailed");
                        else setResponseStyle("comprehensive");
                      }}
                      max={100}
                      step={1}
                      className="flex-1"
                    />
                    <span className="text-sm text-muted-foreground">Detalhado</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Atualmente: <span className="font-medium capitalize">{responseStyle}</span>
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="knowledge" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Base de Conhecimento</CardTitle>
              <CardDescription>
                Informações que o agente deve conhecer sobre seu negócio
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="knowledge-base">Conhecimento do Negócio</Label>
                <Textarea
                  id="knowledge-base"
                  placeholder="Cole aqui todas as informações sobre seus produtos, serviços, políticas, preços, etc..."
                  value={knowledgeBase}
                  onChange={(e) => setKnowledgeBase(e.target.value)}
                  rows={16}
                  data-testid="textarea-knowledge"
                />
                <p className="text-xs text-muted-foreground">
                  Quanto mais informações você fornecer, mais preciso e útil será o agente
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="examples" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Conversas de Exemplo</CardTitle>
              <CardDescription>
                Exemplos de como o agente deve responder em diferentes situações
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <MessageCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">Em breve</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  A funcionalidade de exemplos de conversas estará disponível em breve
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end">
        <Button
          onClick={handleSave}
          disabled={saveMutation.isPending}
          size="lg"
          data-testid="button-save-training"
        >
          <Save className="h-4 w-4 mr-2" />
          {saveMutation.isPending ? "Salvando..." : "Salvar Configurações"}
        </Button>
      </div>
    </div>
  );
}
