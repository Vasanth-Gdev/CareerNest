import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, Send, Loader2, Plus, Trash2, MessageSquare } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";

export const Route = createFileRoute("/app/chat")({
  head: () => ({ meta: [{ title: "AI Counselor — Career Advisor AI" }] }),
  component: ChatPage,
});

interface Conversation {
  id: string;
  title: string;
  updated_at: string;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const SUGGESTED = [
  "Which career suits me best?",
  "Compare data science and cybersecurity",
  "Create a 6-month roadmap for becoming a product designer",
  "How do I prepare for tech interviews as a student?",
];

function ChatPage() {
  const { user, session } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Load conversations
  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase
        .from("chat_conversations")
        .select("id, title, updated_at")
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false });
      setConversations(data ?? []);
      if (data?.[0]) setActiveId(data[0].id);
    })();
  }, [user]);

  // Load messages for active conversation
  useEffect(() => {
    if (!activeId) {
      setMessages([]);
      return;
    }
    (async () => {
      const { data } = await supabase
        .from("chat_messages")
        .select("id, role, content")
        .eq("conversation_id", activeId)
        .order("created_at");
      setMessages(
        (data ?? []).map((m) => ({
          id: m.id,
          role: m.role as "user" | "assistant",
          content: m.content,
        })),
      );
    })();
  }, [activeId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, streaming]);

  const newChat = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from("chat_conversations")
      .insert({ user_id: user.id, title: "New chat" })
      .select()
      .single();
    if (error || !data) return toast.error(error?.message ?? "Failed to create chat");
    setConversations([data as Conversation, ...conversations]);
    setActiveId(data.id);
    setMessages([]);
  };

  const deleteChat = async (id: string) => {
    await supabase.from("chat_conversations").delete().eq("id", id);
    setConversations((c) => c.filter((x) => x.id !== id));
    if (activeId === id) setActiveId(null);
  };

  const send = async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || !user || !session) return;

    let convId = activeId;
    let isNewConv = false;
    if (!convId) {
      const { data, error } = await supabase
        .from("chat_conversations")
        .insert({ user_id: user.id, title: content.slice(0, 60) })
        .select()
        .single();
      if (error || !data) return toast.error(error?.message ?? "Failed to start chat");
      convId = data.id;
      setActiveId(convId);
      setConversations((c) => [data as Conversation, ...c]);
      isNewConv = true;
    } else if (messages.length === 0) {
      await supabase
        .from("chat_conversations")
        .update({ title: content.slice(0, 60) })
        .eq("id", convId);
      setConversations((c) =>
        c.map((x) => (x.id === convId ? { ...x, title: content.slice(0, 60) } : x)),
      );
    }

    const userMsg: Message = { id: crypto.randomUUID(), role: "user", content };
    const assistantMsg: Message = { id: crypto.randomUUID(), role: "assistant", content: "" };
    const nextMessages = [...messages, userMsg];
    setMessages([...nextMessages, assistantMsg]);
    setInput("");
    setStreaming(true);

    // Persist user message
    await supabase.from("chat_messages").insert({
      conversation_id: convId,
      user_id: user.id,
      role: "user",
      content,
    });

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      if (!res.ok || !res.body) {
        const errText = await res.text().catch(() => "");
        toast.error(errText || "AI request failed");
        setStreaming(false);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let assistantText = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) continue;
          const payload = trimmed.slice(5).trim();
          if (payload === "[DONE]") continue;
          try {
            const json = JSON.parse(payload);
            const delta = json.choices?.[0]?.delta?.content;
            if (delta) {
              assistantText += delta;
              setMessages((prev) => {
                const copy = [...prev];
                copy[copy.length - 1] = { ...assistantMsg, content: assistantText };
                return copy;
              });
            }
          } catch {
            // ignore parse errors on keepalive lines
          }
        }
      }

      // Persist final assistant message
      if (assistantText) {
        await supabase.from("chat_messages").insert({
          conversation_id: convId,
          user_id: user.id,
          role: "assistant",
          content: assistantText,
        });
      }
    } catch (err) {
      console.error(err);
      toast.error("Connection error");
    } finally {
      setStreaming(false);
    }
  };

  return (
    <div className="grid md:grid-cols-[260px_1fr] gap-4 h-[calc(100vh-7rem)]">
      {/* Conversations sidebar */}
      <Card className="glass p-3 hidden md:flex flex-col overflow-hidden">
        <Button onClick={newChat} variant="outline" size="sm" className="mb-3">
          <Plus className="h-4 w-4" /> New chat
        </Button>
        <div className="flex-1 overflow-y-auto space-y-1">
          {conversations.length === 0 && (
            <p className="text-xs text-muted-foreground px-2">No chats yet</p>
          )}
          {conversations.map((c) => (
            <div
              key={c.id}
              className={`group flex items-center justify-between gap-1 rounded-lg px-2 py-2 text-sm cursor-pointer transition-smooth ${
                c.id === activeId ? "bg-primary/15 text-foreground" : "hover:bg-card/60 text-muted-foreground"
              }`}
              onClick={() => setActiveId(c.id)}
            >
              <div className="flex items-center gap-2 truncate">
                <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{c.title}</span>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteChat(c.id);
                }}
                className="opacity-0 group-hover:opacity-100 hover:text-destructive"
                aria-label="Delete chat"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </Card>

      {/* Chat area */}
      <Card className="glass-strong flex flex-col overflow-hidden">
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
          {messages.length === 0 && !streaming && (
            <div className="h-full grid place-items-center text-center">
              <div className="max-w-md">
                <div className="mx-auto h-12 w-12 rounded-xl bg-gradient-primary grid place-items-center shadow-glow mb-4">
                  <Sparkles className="h-6 w-6 text-primary-foreground" />
                </div>
                <h2 className="text-xl font-semibold">Your AI Career Counselor</h2>
                <p className="text-sm text-muted-foreground mt-2">
                  Personalized to your profile and quiz results. Ask anything career-related.
                </p>
                <div className="grid gap-2 mt-6">
                  {SUGGESTED.map((s) => (
                    <button
                      key={s}
                      onClick={() => send(s)}
                      className="text-left text-sm p-3 rounded-lg border border-border hover:border-primary/50 hover:bg-card/60 transition-smooth"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                  m.role === "user"
                    ? "bg-gradient-primary text-primary-foreground shadow-glow"
                    : "glass border-border"
                }`}
              >
                {m.role === "assistant" ? (
                  <div className="prose prose-sm prose-invert max-w-none prose-p:my-2 prose-ul:my-2 prose-headings:mt-2">
                    <ReactMarkdown>{m.content || (streaming ? "…" : "")}</ReactMarkdown>
                  </div>
                ) : (
                  <p className="text-sm whitespace-pre-wrap">{m.content}</p>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-border/50 p-3 md:p-4">
          <div className="flex gap-2 items-end">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              placeholder="Ask about careers, colleges, skills…"
              rows={1}
              className="resize-none min-h-[44px] max-h-32"
              disabled={streaming}
            />
            <Button
              onClick={() => send()}
              disabled={streaming || !input.trim()}
              className="bg-gradient-primary shadow-glow"
              size="icon"
            >
              {streaming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
          <p className="text-[11px] text-muted-foreground mt-2 text-center">
            Guidance only — not a guarantee. Always verify important decisions.
          </p>
        </div>
      </Card>
    </div>
  );
}
