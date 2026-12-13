import { useEffect, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { SendHorizontal } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { getAuthorDetails } from "@/lib/author";

type CommentFormProps = {
  placeholder: string;
  authorName?: string;
  onSubmit: (comment: string) => Promise<void>;
};

function CommentForm({ placeholder, authorName, onSubmit }: CommentFormProps) {
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { displayName, initials } = getAuthorDetails(authorName);
  const canSend = comment.trim() !== "" && !submitting;

  // El campo crece con el texto (hasta el máximo que marca la clase max-h)
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [comment]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canSend) return;

    try {
      setSubmitting(true);
      await onSubmit(comment.trim());
      // Solo se limpia si el envío salió bien
      setComment("");
    } catch {
      // El error ya se informa con un toast en useComment;
      // acá solo evitamos perder lo que escribió el usuario.
    } finally {
      setSubmitting(false);
    }
  };

  // Enter envía; Shift + Enter agrega un salto de línea
  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      e.currentTarget.form?.requestSubmit();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-start gap-3" noValidate>
      <Avatar size="lg" className="mt-0.5 shrink-0">
        <AvatarImage src="" alt={displayName} />
        <AvatarFallback>{initials}</AvatarFallback>
      </Avatar>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-end gap-2 rounded-2xl border border-input bg-card/50 py-1.5 pr-1.5 pl-4 transition-shadow focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/40">
          <textarea
            ref={textareaRef}
            rows={1}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            readOnly={submitting}
            aria-label="Escribir un comentario"
            className="max-h-40 min-h-8 flex-1 resize-none bg-transparent py-1.5 text-sm leading-relaxed text-foreground outline-none placeholder:text-muted-foreground"
          />
          <Button
            type="submit"
            size="icon"
            aria-label="Enviar comentario"
            disabled={!canSend}
            className="size-8 shrink-0 rounded-full"
          >
            <SendHorizontal className="size-4" />
          </Button>
        </div>
        <p className="hidden px-2 text-xs text-muted-foreground sm:block">
          Enter para enviar · Shift + Enter para una línea nueva
        </p>
      </div>
    </form>
  );
}

export default CommentForm;
