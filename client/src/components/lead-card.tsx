import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MessageSquare, Phone } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

interface LeadCardProps {
  id: string;
  name: string;
  phoneNumber: string;
  status: string;
  tags?: string[];
  createdAt: Date;
  onViewConversation?: () => void;
}

export function LeadCard({
  id,
  name,
  phoneNumber,
  status,
  tags = [],
  createdAt,
  onViewConversation,
}: LeadCardProps) {
  const initials = name
    ? name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : phoneNumber.slice(-2);

  const getStatusVariant = (status: string): "default" | "secondary" | "outline" => {
    switch (status) {
      case "new":
        return "default";
      case "qualified":
        return "secondary";
      case "converted":
        return "outline";
      default:
        return "secondary";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "new":
        return "Novo";
      case "qualified":
        return "Qualificado";
      case "converted":
        return "Convertido";
      case "lost":
        return "Perdido";
      default:
        return status;
    }
  };

  return (
    <Card className="hover-elevate" data-testid={`card-lead-${id}`}>
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <Avatar className="h-12 w-12">
            <AvatarFallback className="bg-primary/10 text-primary font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-base truncate" data-testid={`text-lead-name-${id}`}>
                  {name || "Sem nome"}
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <Phone className="h-3 w-3 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground font-mono">{phoneNumber}</p>
                </div>
              </div>

              <Badge variant={getStatusVariant(status)}>
                {getStatusLabel(status)}
              </Badge>
            </div>

            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-2">
                {tags.map((tag, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between gap-2 mt-3">
              <p className="text-xs text-muted-foreground">
                Criado {formatDistanceToNow(createdAt, { addSuffix: true, locale: ptBR })}
              </p>

              <Button
                size="sm"
                variant="outline"
                onClick={onViewConversation}
                data-testid={`button-view-conversation-${id}`}
              >
                <MessageSquare className="h-3 w-3 mr-1" />
                Ver Conversa
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
