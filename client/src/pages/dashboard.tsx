import { MetricCard } from "@/components/metric-card";
import { ConversationCard } from "@/components/conversation-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageSquare, Users, TrendingUp, Clock } from "lucide-react";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/stats"],
  });

  const { data: recentConversations, isLoading: conversationsLoading } = useQuery({
    queryKey: ["/api/conversations/recent"],
  });

  if (statsLoading) {
    return (
      <div className="p-6 space-y-6">
        <div>
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-semibold mb-2">Dashboard</h1>
        <p className="text-muted-foreground">
          Visão geral do seu agente de IA para WhatsApp
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total de Leads"
          value={stats?.totalLeads || 0}
          change="+12% este mês"
          changeType="positive"
          icon={Users}
          trend={[45, 52, 48, 61, 58, 65, 72]}
        />
        <MetricCard
          title="Conversas Ativas"
          value={stats?.activeConversations || 0}
          change="8 novas hoje"
          changeType="positive"
          icon={MessageSquare}
          trend={[32, 38, 35, 42, 48, 45, 51]}
        />
        <MetricCard
          title="Taxa de Resposta"
          value={`${stats?.responseRate || 0}%`}
          change="+5% vs. semana passada"
          changeType="positive"
          icon={TrendingUp}
          trend={[78, 82, 80, 85, 88, 91, 94]}
        />
        <MetricCard
          title="Tempo Médio de Resposta"
          value={stats?.avgResponseTime || "2.3min"}
          change="-18s vs. ontem"
          changeType="positive"
          icon={Clock}
          trend={[180, 165, 155, 142, 138, 135, 128]}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Conversas Recentes</CardTitle>
        </CardHeader>
        <CardContent>
          {conversationsLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24" />
              ))}
            </div>
          ) : recentConversations && recentConversations.length > 0 ? (
            <div className="space-y-4">
              {recentConversations.map((conversation: any) => (
                <ConversationCard
                  key={conversation.id}
                  id={conversation.id}
                  leadName={conversation.leadName}
                  phoneNumber={conversation.phoneNumber}
                  lastMessage={conversation.lastMessage}
                  lastMessageAt={new Date(conversation.lastMessageAt)}
                  status={conversation.status}
                  unreadCount={conversation.unreadCount}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Nenhuma conversa ainda</h3>
              <p className="text-muted-foreground">
                As conversas aparecerão aqui quando os leads começarem a interagir
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
