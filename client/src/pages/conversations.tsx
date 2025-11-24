import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ConversationCard } from "@/components/conversation-card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, MessageSquare } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function Conversations() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: conversations, isLoading } = useQuery({
    queryKey: ["/api/conversations", { search: searchTerm, status: statusFilter }],
  });

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-semibold mb-2">Conversas</h1>
        <p className="text-muted-foreground">
          Gerencie todas as conversas com seus leads
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome ou telefone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
            data-testid="input-search-conversations"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48" data-testid="select-status-filter">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="active">Ativo</SelectItem>
            <SelectItem value="waiting">Aguardando</SelectItem>
            <SelectItem value="closed">Fechado</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : conversations && conversations.length > 0 ? (
        <div className="space-y-4">
          {conversations.map((conversation: any) => (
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
        <div className="text-center py-24">
          <MessageSquare className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold mb-2">Nenhuma conversa encontrada</h3>
          <p className="text-muted-foreground max-w-md mx-auto">
            {searchTerm || statusFilter !== "all"
              ? "Tente ajustar os filtros de busca"
              : "As conversas aparecerão aqui quando os leads começarem a interagir"}
          </p>
        </div>
      )}
    </div>
  );
}
