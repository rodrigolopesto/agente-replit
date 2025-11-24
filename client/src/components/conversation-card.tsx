import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Link } from "wouter";

interface ConversationCardProps {
  id: string;
  leadName: string;
  phoneNumber: string;
  lastMessage: string;
  lastMessageAt: Date;
  status: string;
  unreadCount?: number;
}

export function ConversationCard({
  id,
  leadName,
  phoneNumber,
  lastMessage,
  lastMessageAt,
  status,
  unreadCount = 0,
}: ConversationCardProps) {
  const initials = leadName
    ? leadName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : phoneNumber.slice(-2);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500";
      case "waiting":
        return "bg-yellow-500";
      case "closed":
        return "bg-gray-400";
      default:
        return "bg-gray-400";
    }
  };

  return (
    <Link href={`/conversations/${id}`}>
      <Card 
        className="hover-elevate active-elevate-2 cursor-pointer" 
        data-testid={`card-conversation-${id}`}
      >
        <CardContent className="p-4">
          <div className="flex items-start gap-4">
            <div className="relative">
              <Avatar className="h-12 w-12">
                <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div
                className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-card ${getStatusColor(status)}`}
              />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2 mb-1">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-base truncate" data-testid={`text-lead-name-${id}`}>
                    {leadName || phoneNumber}
                  </h3>
                  <p className="text-xs text-muted-foreground font-mono">{phoneNumber}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <p className="text-xs text-muted-foreground whitespace-nowrap">
                    {formatDistanceToNow(lastMessageAt, { addSuffix: true, locale: ptBR })}
                  </p>
                  {unreadCount > 0 && (
                    <Badge variant="default" className="h-5 min-w-5 px-1.5 text-xs">
                      {unreadCount}
                    </Badge>
                  )}
                </div>
              </div>

              <p className="text-sm text-muted-foreground line-clamp-2" data-testid={`text-last-message-${id}`}>
                {lastMessage}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
