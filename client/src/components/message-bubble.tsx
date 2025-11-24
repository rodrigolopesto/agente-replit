import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Image, Video, Link as LinkIcon } from "lucide-react";

interface MessageBubbleProps {
  content: string;
  direction: "incoming" | "outgoing";
  timestamp: Date;
  mediaUrl?: string;
  mediaType?: string;
}

export function MessageBubble({
  content,
  direction,
  timestamp,
  mediaUrl,
  mediaType,
}: MessageBubbleProps) {
  const isOutgoing = direction === "outgoing";

  return (
    <div
      className={cn(
        "flex w-full mb-4",
        isOutgoing ? "justify-end" : "justify-start"
      )}
      data-testid={`message-${direction}`}
    >
      <div
        className={cn(
          "max-w-[70%] rounded-lg p-3 space-y-2",
          isOutgoing
            ? "bg-primary text-primary-foreground"
            : "bg-muted text-foreground"
        )}
      >
        {mediaUrl && (
          <div className="rounded-md overflow-hidden mb-2">
            {mediaType?.startsWith("image") && (
              <div className="flex items-center gap-2 text-sm">
                <Image className="h-4 w-4" />
                <span className="truncate">Imagem anexada</span>
              </div>
            )}
            {mediaType?.startsWith("video") && (
              <div className="flex items-center gap-2 text-sm">
                <Video className="h-4 w-4" />
                <span className="truncate">Vídeo anexado</span>
              </div>
            )}
            {!mediaType?.startsWith("image") && !mediaType?.startsWith("video") && (
              <div className="flex items-center gap-2 text-sm">
                <LinkIcon className="h-4 w-4" />
                <span className="truncate">Arquivo anexado</span>
              </div>
            )}
          </div>
        )}

        <p className="text-sm whitespace-pre-wrap break-words">{content}</p>

        <p
          className={cn(
            "text-xs",
            isOutgoing
              ? "text-primary-foreground/70"
              : "text-muted-foreground"
          )}
        >
          {format(timestamp, "HH:mm", { locale: ptBR })}
        </p>
      </div>
    </div>
  );
}
