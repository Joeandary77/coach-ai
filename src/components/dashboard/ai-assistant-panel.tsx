"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

import {
  Sparkles,
  Send,
  RotateCcw,
  ArrowUpRight,
  Bot,
  UserRound,
  Maximize2,
  Loader2,
  Copy,
  Check,
} from "lucide-react";

import { motion } from "motion/react";
import { suggestedPrompts } from "@/data/dashboard";
import { openCoachAIPopup } from "@/components/layout/floating-ai-coach";
import { cn } from "@/lib/utils";

const BACKEND_URL_STORAGE_KEY = "coachai_backend_url_v1";
const DEFAULT_GROUP_STORAGE_KEY = "coachai_default_group_v1";
const DEFAULT_BACKEND_URL = "";

const AGE_GROUPS = ["U8", "U10", "U12 (B)", "U12 (A)", "U14-16"] as const;
const WEEKS = [1, 2, 3, 4] as const;

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  content: string;
  meta?: string;
}

interface AIAssistantPanelProps {
  fullPage?: boolean;
  initialGroup?: string;
  initialWeek?: number;
  initialPrompt?: string;
}

const initialMessages: ChatMessage[] = [
  {
    id: "welcome",
    role: "assistant",
    content:
      "Welcome, Coach! Choose an age group and week above or ask about Month 1 basketball drills, 60m court sessions, 30m post-practice fitness, or 90m Saturday blocks.",
  },
];

function getBackendBaseUrl(): string {
  if (typeof window === "undefined") return DEFAULT_BACKEND_URL;
  const saved = localStorage.getItem(BACKEND_URL_STORAGE_KEY)?.trim();
  if (!saved || saved === "http://127.0.0.1:8000") {
    return DEFAULT_BACKEND_URL;
  }
  return saved.replace(/\/+$/, "");
}

function detectAgeGroupFromPrompt(text: string): string | null {
  if (/\bu14\s*[-–]?\s*16\b/i.test(text)) return "U14-16";
  if (/\bu12\s*\(\s*a\s*\)/i.test(text)) return "U12 (A)";
  if (/\bu12\s*\(\s*b\s*\)/i.test(text)) return "U12 (B)";
  if (/\bu12\b/i.test(text)) return "U12 (A)";
  if (/\bu10\b/i.test(text)) return "U10";
  if (/\bu8\b/i.test(text)) return "U8";
  return null;
}

function formatAssistantLines(content: string): string[] {
  return content
    .split(/\n+/)
    .map((line) => line.replace(/^-\s*/, "").trim())
    .filter(Boolean);
}

export function AIAssistantPanel({
  fullPage = false,
  initialGroup,
  initialWeek,
  initialPrompt,
}: AIAssistantPanelProps) {
  const validInitialGroup =
    initialGroup && (AGE_GROUPS as readonly string[]).includes(initialGroup)
      ? initialGroup
      : undefined;
  const validInitialWeek =
    initialWeek && (WEEKS as readonly number[]).includes(initialWeek)
      ? initialWeek
      : undefined;

  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [backendConnected, setBackendConnected] = useState<boolean | null>(
    null
  );
  const [selectedGroup, setSelectedGroup] = useState<string>(
    validInitialGroup ?? "U12 (A)"
  );
  const [selectedWeek, setSelectedWeek] = useState<number>(
    validInitialWeek ?? 1
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const autoSentPromptRef = useRef<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || validInitialGroup) return;
    const savedGroup = localStorage.getItem(DEFAULT_GROUP_STORAGE_KEY)?.trim();
    if (savedGroup && (AGE_GROUPS as readonly string[]).includes(savedGroup)) {
      setSelectedGroup(savedGroup);
    }
  }, [validInitialGroup]);

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    let cancelled = false;
    async function probeHealth() {
      try {
        const res = await fetch(`${getBackendBaseUrl()}/health`);
        if (!cancelled) {
          setBackendConnected(res.ok);
        }
      } catch {
        if (!cancelled) {
          setBackendConnected(false);
        }
      }
    }
    void probeHealth();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleCopyMessage(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1600);
    } catch {
      // Ignore clipboard permission restrictions
    }
  }

  const sendMessage = useCallback(
    async (value: string, overrideGroup?: string, overrideWeek?: number) => {
      const content = value.trim();
      if (!content || isSending) return;

      const baseGroup = overrideGroup ?? selectedGroup;
      const effectiveWeek = overrideWeek ?? selectedWeek;
      const detectedGroup = detectAgeGroupFromPrompt(content);
      const effectiveGroup = detectedGroup ?? baseGroup;
      if (detectedGroup && detectedGroup !== selectedGroup) {
        setSelectedGroup(detectedGroup);
      }

      const userMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content,
      };

      setMessages((previous) => [...previous, userMessage]);
      setInput("");
      setIsSending(true);

      try {
        const response = await fetch(
          `${getBackendBaseUrl()}/api/v1/coach/chat`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              message: content,
              age_group: effectiveGroup,
              week: effectiveWeek,
            }),
          }
        );

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data = (await response.json()) as {
          reply: string;
          grounded_topics?: string[];
          model_mode?: string;
        };

        setBackendConnected(true);
        setMessages((previous) => [
          ...previous,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            content: data.reply,
            meta: data.grounded_topics?.length
              ? `${effectiveGroup} · Week ${effectiveWeek} · ${data.grounded_topics.join(" · ")}`
              : data.model_mode,
          },
        ]);
      } catch {
        setBackendConnected(false);
        setMessages((previous) => [
          ...previous,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            content:
              "CoachAI cloud assistant is waking up or temporarily unreachable. Wait a few seconds and send your question again.",
            meta: "Reconnecting",
          },
        ]);
      } finally {
        setIsSending(false);
      }
    },
    [isSending, selectedGroup, selectedWeek]
  );

  useEffect(() => {
    const trimmed = initialPrompt?.trim();
    if (!trimmed || autoSentPromptRef.current === trimmed) return;
    autoSentPromptRef.current = trimmed;
    void sendMessage(trimmed, validInitialGroup, validInitialWeek);
  }, [initialPrompt, validInitialGroup, validInitialWeek, sendMessage]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  function resetConversation() {
    setMessages(initialMessages);
    setInput("");
  }

  return (
    <motion.section
      initial={false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className={cn(
        "flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-card shadow-sm",
        fullPage
          ? "min-h-[34rem] lg:h-[calc(100dvh-11rem)]"
          : "h-160"
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <Sparkles className="h-5 w-5" />
          </div>

          <div className="min-w-0">
            <h2 className="text-sm font-bold sm:text-base">
              AI Coaching Assistant
            </h2>

            <div className="mt-0.5 flex items-center gap-1.5">
              <span
                className={cn(
                  "h-2 w-2 rounded-full",
                  backendConnected === true
                    ? "bg-emerald-500"
                    : backendConnected === false
                    ? "bg-amber-500"
                    : "bg-slate-400"
                )}
              />

              <span className="text-xs text-muted-foreground">
                {backendConnected === true
                  ? "CoachAI cloud connected"
                  : backendConnected === false
                  ? "Waking cloud assistant..."
                  : "Checking connection..."}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Age group"
            value={selectedGroup}
            onChange={(e) => setSelectedGroup(e.target.value)}
            className="h-8 rounded-lg border bg-background px-2.5 text-xs font-medium outline-none focus:border-primary"
          >
            {AGE_GROUPS.map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>

          <select
            aria-label="Training week"
            value={selectedWeek}
            onChange={(e) => setSelectedWeek(Number(e.target.value))}
            className="h-8 rounded-lg border bg-background px-2.5 text-xs font-medium outline-none focus:border-primary"
          >
            {WEEKS.map((wk) => (
              <option key={wk} value={wk}>
                Week {wk}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={resetConversation}
            aria-label="Reset conversation"
            title="Reset conversation"
            className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          {!fullPage && (
            <button
              type="button"
              onClick={() => openCoachAIPopup({ ageGroup: selectedGroup })}
              aria-label="Open AI Coach popup"
              title="Open AI Coach popup"
              className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Maximize2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div
        ref={messagesContainerRef}
        role="log"
        aria-label="Chat conversation"
        aria-live="polite"
        className="min-h-0 flex-1 space-y-5 overflow-y-auto bg-background/40 p-5"
      >
        {messages.map((message) => {
          const isAssistant = message.role === "assistant";
          const lines = isAssistant ? formatAssistantLines(message.content) : [];

          return (
            <div
              key={message.id}
              className={cn(
                "flex items-start gap-3",
                !isAssistant && "flex-row-reverse"
              )}
            >
              <div
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                  isAssistant
                    ? "bg-primary/15 text-primary"
                    : "bg-secondary text-secondary-foreground"
                )}
              >
                {isAssistant ? (
                  <Bot className="h-4 w-4" />
                ) : (
                  <UserRound className="h-4 w-4" />
                )}
              </div>

              <div
                className={cn(
                  "max-w-[85%] min-w-0 rounded-2xl px-4 py-3.5 text-sm leading-relaxed wrap-break-word",
                  isAssistant
                    ? "rounded-tl-sm border bg-card text-card-foreground shadow-2xs"
                    : "rounded-tr-sm bg-secondary text-secondary-foreground"
                )}
              >
                {isAssistant && lines.length > 1 ? (
                  <ul className="space-y-2.5">
                    {lines.map((line, idx) => (
                      <li
                        key={`${message.id}-${idx}`}
                        className="border-b border-border/50 pb-2 last:border-b-0 last:pb-0"
                      >
                        {line}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>{message.content}</p>
                )}

                {(message.meta || isAssistant) && (
                  <div className="mt-2.5 flex items-center justify-between gap-3 pt-1 text-[11px] text-muted-foreground">
                    <span>{message.meta ?? ""}</span>
                    {isAssistant && message.id !== "welcome" && (
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopyMessage(message.id, message.content)
                        }
                        className="inline-flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      >
                        {copiedId === message.id ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-500" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {messages.length === 1 && (
          <div className="space-y-2.5 pt-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Suggested questions
            </p>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {suggestedPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void sendMessage(prompt)}
                  className="group flex items-center justify-between gap-2.5 rounded-xl border bg-card p-3.5 text-left text-xs leading-relaxed transition-colors hover:border-primary/50 hover:bg-accent"
                >
                  <span>{prompt}</span>

                  <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="border-t bg-card px-5 py-3.5">
        <form onSubmit={handleSubmit} className="flex items-center gap-2.5">
          <input
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask CoachAI..."
            aria-label="Your message"
            maxLength={1000}
            disabled={isSending}
            className="h-11 min-w-0 flex-1 rounded-xl border bg-background px-3.5 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
          />

          <button
            type="submit"
            disabled={!input.trim() || isSending}
            aria-label="Send message"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-colors hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isSending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </button>
        </form>

        <p className="mt-2 text-center text-[11px] leading-relaxed text-muted-foreground">
          Avoid sharing personal player information.
        </p>
      </div>
    </motion.section>
  );
}

