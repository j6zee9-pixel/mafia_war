import { useEffect, useRef, useState } from "react";
import { Lock, MessagesSquare, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export default function ChatPanel({ messages = [], channel = "public", canSend, hint, onSend, busy, meId }) {
  const [text, setText] = useState("");
  const listRef = useRef(null);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages.length, channel]);

  const submit = (event) => {
    event.preventDefault();
    const clean = text.trim();
    if (!clean) return;
    onSend(clean);
    setText("");
  };

  const isMafia = channel === "mafia";

  return (
    <div className="panel rounded-2xl p-5">
      <div className="flex items-center gap-2">
        {isMafia ? <Lock className="h-4 w-4 text-primary" /> : <MessagesSquare className="h-4 w-4 text-accent" />}
        <p className={cn("text-xs", isMafia ? "text-primary" : "text-accent")}>
          {isMafia ? "دردشة المافيا السرية" : "دردشة الغرفة"}
        </p>
      </div>

      <div ref={listRef} className="mt-3 max-h-56 space-y-2 overflow-y-auto scrollbar-none">
        {!messages.length && (
          <p className="py-6 text-center text-xs text-muted-foreground">
            {isMafia ? "لا رسائل بين المافيا بعد." : "لا رسائل بعد. ابدأ الحديث."}
          </p>
        )}
        {messages.map((message) => {
          const mine = message.author_player_id === meId;
          return (
            <div key={message.id} className={cn("flex flex-col", mine ? "items-end" : "items-start")}>
              <span className="text-[10px] text-muted-foreground">{message.author_name}</span>
              <span
                className={cn(
                  "mt-0.5 max-w-[85%] rounded-xl px-3 py-1.5 text-sm",
                  isMafia
                    ? "border border-primary/30 bg-primary/10 text-foreground"
                    : "border border-border/70 bg-secondary/40 text-foreground"
                )}
              >
                {message.text}
              </span>
            </div>
          );
        })}
      </div>

      <form onSubmit={submit} className="mt-3 flex gap-2">
        <Input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={canSend ? "اكتب رسالة…" : hint || "الدردشة مغلقة الآن"}
          maxLength={300}
          disabled={!canSend}
          className="bg-secondary/40"
        />
        <Button type="submit" size="icon" disabled={!canSend || busy || !text.trim()} aria-label="إرسال">
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}