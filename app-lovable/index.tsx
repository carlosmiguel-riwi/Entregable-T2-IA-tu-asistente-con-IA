import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Globe,
  Info,
  Leaf,
  Lightbulb,
  Menu,
  MessageSquare,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  Users,
  X,
} from "lucide-react";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Toaster, toast } from "sonner";
import { askMatilda } from "@/lib/chat.functions";
import { isSensitive, MODELS } from "@/lib/chat";
import { cn } from "@/lib/utils";
import type { UIMessage } from "ai";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Matilda · Tu espacio para preguntar" },
      {
        name: "description",
        content:
          "Conversa con Matilda: respuestas claras, sesiones independientes e inteligencia artificial responsable.",
      },
      { property: "og:title", content: "Matilda · Tu espacio para preguntar" },
      {
        property: "og:description",
        content: "Una conversación más clara. Un asistente de IA responsable.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Matilda,
});

const USERS = [
  { id: "1", name: "Usuario 1", initials: "U1", note: "Tu espacio personal" },
  { id: "2", name: "Usuario 2", initials: "U2", note: "Conversación independiente" },
  { id: "3", name: "Usuario 3", initials: "U3", note: "Conversación independiente" },
];
const SUGGESTIONS = [
  {
    icon: BookOpen,
    title: "Aprende algo nuevo",
    text: "Explícame un tema de forma sencilla",
    prompt:
      "Explícame qué es la inteligencia artificial de forma sencilla, con un ejemplo cotidiano.",
  },
  {
    icon: Lightbulb,
    title: "Dale forma a una idea",
    text: "Encuentra un buen punto de partida",
    prompt:
      "Quiero empezar un proyecto personal. Ayúdame a ordenar mis ideas y pregúntame qué contexto necesitas.",
  },
  {
    icon: Globe,
    title: "Resuelve una duda",
    text: "Haz esa pregunta que tienes en mente",
    prompt: "¿Cómo puedo evaluar si una fuente de información es confiable?",
  },
];
type DemoMessage = UIMessage & { sensitive?: boolean };
type DemoSession = { messages: DemoMessage[]; draft: string; error: string | null };
function Brand({ large = false }: { large?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "brand-mark inline-flex shrink-0 items-center justify-center bg-primary text-primary-foreground",
        large ? "size-20 rounded-[25px] text-6xl shadow-sm" : "size-10 rounded-xl text-3xl",
      )}
    >
      m
    </span>
  );
}

function Matilda() {
  const [active, setActive] = useState("1");
  const [sessions, setSessions] = useState<Record<string, DemoSession>>({});
  const [model, setModel] = useState<(typeof MODELS)[number]["id"]>("qwen/qwen3-30b-a3b");
  const [decisions, setDecisions] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [clearDialog, setClearDialog] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const requestLock = useRef(false);
  const call = useServerFn(askMatilda);
  const mutation = useMutation({ mutationFn: call });
  const session = sessions[active] ?? { messages: [], draft: "", error: null };
  const user = USERS.find((u) => u.id === active) ?? USERS[0]!;
  const busy = busyId === active;
  const empty = session.messages.length === 0;
  const selectedModel = MODELS.find((m) => m.id === model)!;
  const patch = (id: string, changes: Partial<DemoSession>) =>
    setSessions((prev) => ({
      ...prev,
      [id]: { messages: [], draft: "", error: null, ...prev[id], ...changes },
    }));
  useEffect(() => {
    setReady(true);
  }, []);
  useEffect(() => {
    if (!decisions && !clearDialog && !mobileNav) inputRef.current?.focus();
  }, [active, busyId, decisions, clearDialog, mobileNav]);

  async function send(raw: string, retry = false) {
    const text = raw.trim();
    if (!text || requestLock.current) return;
    if (text.length > 6000) {
      patch(active, { error: "Tu consulta puede tener hasta 6000 caracteres." });
      return;
    }
    const id = active;
    const userMessage: DemoMessage = {
      id: crypto.randomUUID(),
      role: "user",
      parts: [{ type: "text", text }],
    };
    const nextMessages = retry ? session.messages : [...session.messages, userMessage];
    const history = nextMessages.slice(-30).map((message) => ({
      role: message.role === "assistant" ? ("assistant" as const) : ("user" as const),
      content: message.parts
        .filter((p) => p.type === "text")
        .map((p) => p.text)
        .join("\n"),
    }));
    requestLock.current = true;
    setBusyId(id);
    patch(id, { messages: nextMessages, draft: "", error: null });
    try {
      const result = await mutation.mutateAsync({ data: { model, messages: history } });
      if (result.error) {
        patch(id, { error: result.error });
        return;
      }
      const assistant: DemoMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        parts: [{ type: "text", text: result.text }],
        sensitive: isSensitive(text + " " + result.text),
      };
      patch(id, { messages: [...nextMessages, assistant] });
    } catch {
      patch(id, {
        error:
          "No pudimos completar la respuesta. Tu consulta está guardada durante esta visita; puedes volver a intentar.",
      });
    } finally {
      requestLock.current = false;
      setBusyId(null);
      inputRef.current?.focus();
    }
  }
  async function copy(message: DemoMessage) {
    try {
      await navigator.clipboard.writeText(
        message.parts
          .filter((p) => p.type === "text")
          .map((p) => p.text)
          .join("\n"),
      );
      setCopied(message.id);
      toast.success("Respuesta copiada");
    } catch {
      toast.error("No se pudo copiar. Selecciona el texto para copiarlo manualmente.");
    }
  }
  const chooseUser = (id: string) => {
    setActive(id);
    setMobileNav(false);
  };
  const lastUser = session.messages.filter((m) => m.role === "user").at(-1);
  const retryText =
    lastUser?.parts
      .filter((p) => p.type === "text")
      .map((p) => p.text)
      .join("") ?? "";

  return (
    <div className="flex h-dvh min-h-[560px] bg-background text-foreground">
      <Toaster position="top-center" />
      {mobileNav && (
        <button
          className="fixed inset-0 z-30 bg-foreground/20 md:hidden"
          aria-label="Cerrar menú"
          onClick={() => setMobileNav(false)}
        />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-[264px] shrink-0 flex-col border-r border-border bg-sidebar p-5 transition-transform md:static md:translate-x-0",
          mobileNav ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center gap-3 px-2 pt-3">
          <Brand />
          <div>
            <span className="text-[23px] font-semibold tracking-tight">
              Matilda<span className="text-primary">.</span>
            </span>
            <p className="text-[11px] text-muted-foreground">Un poco más de claridad.</p>
          </div>
          <button
            onClick={() => setMobileNav(false)}
            aria-label="Cerrar panel"
            className="ml-auto md:hidden"
          >
            <X className="size-5" />
          </button>
        </div>
        <button
          disabled={busy}
          onClick={() => setClearDialog(true)}
          className="mt-10 flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-card text-sm font-medium transition hover:border-primary/40 hover:bg-accent disabled:opacity-50"
        >
          <Plus className="size-4" /> Nueva conversación
        </button>
        <div className="mt-9 flex items-center justify-between px-2">
          <h2 className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground">
            TUS ESPACIOS
          </h2>
          <Users className="size-3.5 text-muted-foreground" />
        </div>
        <nav aria-label="Usuarios de demostración" className="mt-3 space-y-1.5">
          {USERS.map((u) => (
            <button
              key={u.id}
              onClick={() => chooseUser(u.id)}
              aria-current={active === u.id ? "true" : undefined}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl p-3 text-left transition",
                active === u.id ? "bg-accent text-primary" : "hover:bg-accent/60",
              )}
            >
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
                  active === u.id ? "bg-primary/10" : "bg-muted text-muted-foreground",
                )}
              >
                {u.initials}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-medium">{u.name}</span>
                <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">
                  {sessions[u.id]?.messages.length
                    ? `${sessions[u.id]?.messages.length} mensajes en esta visita`
                    : u.note}
                </span>
              </span>
              {active === u.id && <span className="size-1.5 rounded-full bg-primary" />}
            </button>
          ))}
        </nav>
        <p className="mt-4 px-3 text-[10px] leading-relaxed text-muted-foreground">
          Usuarios de demostración.
          <br />
          Cada espacio tiene su propia conversación.
        </p>
        <div className="mt-auto rounded-xl border border-border/70 bg-card/60 p-4">
          <ShieldCheck className="mb-2.5 size-5 text-primary" />
          <h3 className="text-xs font-medium">La claridad también es honestidad.</h3>
          <p className="mt-2 text-[11px] leading-[1.7] text-muted-foreground">
            Si no tengo certeza, te lo diré. Una buena respuesta empieza por no inventar.
          </p>
          <button
            onClick={() => setDecisions(true)}
            className="mt-3 flex items-center gap-1 text-[11px] font-medium text-primary"
          >
            Conoce cómo respondo <ArrowUpRight className="size-3" />
          </button>
        </div>
        <div className="mt-5 border-t border-border pt-4">
          <button
            onClick={() => setDecisions(true)}
            className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-xs text-muted-foreground hover:bg-accent"
          >
            <SlidersHorizontal className="size-4" />
            Decisiones y modelo
            <ChevronRight className="ml-auto size-3.5" />
          </button>
          <div className="mt-3 flex items-center gap-2 px-2 text-[10px] text-muted-foreground">
            <span className="size-1.5 rounded-full bg-primary" /> Impulsado por OpenRouter{" "}
            <span className="ml-auto">v1.0</span>
          </div>
        </div>
      </aside>
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex min-h-[82px] items-center justify-between gap-3 border-b border-border px-5 md:px-10">
          <div className="flex min-w-0 items-center gap-3">
            <button
              className="md:hidden"
              aria-label="Abrir menú"
              onClick={() => setMobileNav(true)}
            >
              <Menu className="size-5" />
            </button>
            <MessageSquare className="hidden size-[18px] text-primary sm:block" />
            <div>
              <h1 className="text-sm font-medium">Conversación con Matilda</h1>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Tu espacio para preguntar, explorar y aprender.
              </p>
            </div>
          </div>
          <span className="hidden items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-[10px] text-muted-foreground sm:inline-flex">
            <Leaf className="size-3 text-primary" /> IA responsable
          </span>
        </header>
        <div className="mx-5 mt-4 flex items-center justify-center gap-2 rounded-lg bg-secondary/60 px-3 py-2.5 text-center text-[10px] text-muted-foreground md:mx-10">
          <Info className="size-3.5 shrink-0" />
          <span>
            Las respuestas son generadas por IA. Matilda puede equivocarse; verifica la información
            importante.
          </span>
        </div>
        <div className="flex min-h-0 flex-1 flex-col">
          {empty ? (
            <div className="welcome-enter flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-5 pb-6 pt-8 sm:justify-center">
              <Brand large />
              <p className="mt-7 text-xs font-medium tracking-wide text-primary">
                UN ESPACIO PARA TUS IDEAS
              </p>
              <h2 className="mt-3 text-center text-[32px] font-medium leading-tight tracking-[-0.04em] sm:text-[42px]">
                Hola, soy Matilda<span className="text-primary">.</span>
              </h2>
              <p className="mt-4 max-w-[420px] text-center text-sm leading-7 text-muted-foreground">
                Las buenas conversaciones empiezan con una pregunta.
                <br className="hidden sm:block" /> ¿Qué te gustaría descubrir hoy?
              </p>
              <div className="mt-9 grid w-full max-w-[740px] grid-cols-1 gap-3 sm:grid-cols-3">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s.title}
                    onClick={() => {
                      patch(active, { draft: s.prompt });
                      inputRef.current?.focus();
                    }}
                    className="group rounded-xl border border-border bg-card p-5 text-left transition hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <s.icon className="size-5 text-primary" />
                      <ArrowUpRight className="size-3.5 text-muted-foreground/60 transition group-hover:text-primary" />
                    </div>
                    <h3 className="mt-5 text-xs font-medium">{s.title}</h3>
                    <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                      {s.text}
                    </p>
                  </button>
                ))}
              </div>
              <p className="mt-7 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                <ShieldCheck className="size-3" /> Sin certezas falsas. Con contexto y cuidado.
              </p>
            </div>
          ) : (
            <Conversation
              key={active}
              className="min-h-0 flex-1"
              aria-label={`Historial de ${user.name}`}
            >
              <ConversationContent className="mx-auto w-full max-w-[820px] gap-7 px-5 py-8 md:px-10">
                {session.messages.map((message) => (
                  <Message key={message.id} from={message.role} className="max-w-full">
                    <div
                      className={cn(
                        "mb-1 flex items-center gap-2 text-[11px] font-medium",
                        message.role === "user" && "justify-end",
                      )}
                    >
                      {message.role === "assistant" ? (
                        <>
                          <span className="brand-mark flex size-6 items-center justify-center rounded-lg bg-primary text-lg text-primary-foreground">
                            m
                          </span>{" "}
                          Matilda
                        </>
                      ) : (
                        user.name
                      )}
                    </div>
                    <MessageContent
                      className={
                        message.role === "user"
                          ? "group-[.is-user]:bg-primary group-[.is-user]:text-primary-foreground group-[.is-user]:rounded-2xl"
                          : "leading-7"
                      }
                    >
                      {message.parts.map((part, i) =>
                        part.type === "text" ? (
                          message.role === "assistant" ? (
                            <MessageResponse key={i}>{part.text}</MessageResponse>
                          ) : (
                            <p key={i} className="whitespace-pre-wrap">
                              {part.text}
                            </p>
                          )
                        ) : null,
                      )}
                    </MessageContent>
                    {message.role === "assistant" && (
                      <div>
                        {message.sensitive && (
                          <p className="mb-2 flex items-start gap-1.5 text-[11px] text-warning">
                            <ShieldCheck className="mt-0.5 size-3 shrink-0" />
                            Verifica los datos críticos con fuentes oficiales o un profesional.
                          </p>
                        )}
                        <button
                          onClick={() => copy(message)}
                          aria-label="Copiar respuesta"
                          className="flex items-center gap-1.5 rounded-md px-1 py-1.5 text-[10px] text-muted-foreground hover:text-primary"
                        >
                          {copied === message.id ? (
                            <Check className="size-3" />
                          ) : (
                            <Copy className="size-3" />
                          )}
                          {copied === message.id ? "Copiada" : "Copiar respuesta"}
                        </button>
                      </div>
                    )}
                  </Message>
                ))}
                {busy && (
                  <div
                    role="status"
                    className="flex items-center gap-3 text-sm text-muted-foreground"
                  >
                    <span className="brand-mark flex size-7 items-center justify-center rounded-lg bg-primary text-xl text-primary-foreground">
                      m
                    </span>
                    <Shimmer>Matilda está pensando...</Shimmer>
                  </div>
                )}
              </ConversationContent>
              <ConversationScrollButton aria-label="Ir al último mensaje" />
            </Conversation>
          )}
          <div className="mx-auto w-full max-w-[820px] shrink-0 px-5 pb-5 md:px-10 md:pb-7">
            {session.error && (
              <div
                role="alert"
                className="mb-3 rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-xs text-destructive"
              >
                <p>{session.error}</p>
                <button
                  disabled={busyId !== null}
                  onClick={() => send(retryText, true)}
                  className="mt-2 font-semibold underline disabled:opacity-50"
                >
                  Volver a intentar
                </button>
              </div>
            )}
            <div className="mb-2.5 flex items-center justify-between px-1 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-primary" /> Conversando como{" "}
                <span className="font-medium text-foreground">{user.name}</span>
              </span>
              {!empty && (
                <button
                  disabled={busy}
                  aria-label="Limpiar conversación"
                  onClick={() => setClearDialog(true)}
                  className="flex items-center gap-1 hover:text-destructive disabled:opacity-50"
                >
                  <Trash2 className="size-3" /> Limpiar
                </button>
              )}
            </div>
            <PromptInput
              key={active}
              className="chat-composer"
              onSubmit={(message) => send(message.text)}
            >
              <PromptInputTextarea
                ref={inputRef}
                aria-label="Escribe tu mensaje"
                placeholder="Pregúntame lo que tienes en mente..."
                value={session.draft}
                onChange={(e) => patch(active, { draft: e.target.value })}
                maxLength={6000}
                autoFocus
                disabled={!ready}
              />
              <PromptInputFooter className="justify-between">
                <div className="relative flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="size-1.5 rounded-full bg-primary" />
                  <select
                    aria-label="Modelo de IA"
                    value={model}
                    onChange={(e) => {
                      if (
                        e.target.value === "qwen/qwen3-30b-a3b" ||
                        e.target.value === "openrouter/free"
                      )
                        setModel(e.target.value);
                    }}
                    disabled={busyId !== null}
                    className="max-w-[190px] appearance-none bg-transparent pr-5 text-[11px] focus:outline-primary"
                  >
                    {MODELS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-0 size-3" />
                </div>
                <PromptInputSubmit
                  aria-label={busy ? "Generando respuesta" : "Enviar mensaje"}
                  status={busy ? "submitted" : "ready"}
                  disabled={!ready || busyId !== null || !session.draft.trim()}
                  className="size-9 rounded-xl"
                />
              </PromptInputFooter>
            </PromptInput>
            <div className="mt-3 flex items-center justify-between gap-2 px-1 text-[9px] text-muted-foreground">
              <span>
                Enter para enviar <span className="mx-1.5">·</span> Shift + Enter para nueva línea
              </span>
              <span className="flex items-center gap-1">
                <ShieldCheck className="size-3" />
                Historial solo durante esta visita
              </span>
            </div>
          </div>
        </div>
      </main>
      <Dialog open={decisions} onOpenChange={setDecisions}>
        <DialogContent className="max-w-lg rounded-2xl">
          <DialogHeader>
            <DialogTitle>Decisiones y modelo</DialogTitle>
            <DialogDescription>Transparencia sobre cómo funciona Matilda.</DialogDescription>
          </DialogHeader>
          <div className="space-y-5 text-sm leading-6">
            <section>
              <h3 className="font-semibold text-primary">Modelo seleccionado</h3>
              <p>
                {selectedModel.name}{" "}
                <span className="text-muted-foreground">· {selectedModel.description}</span>
              </p>
              <code className="text-xs text-muted-foreground">{model}</code>
              <p className="mt-1 text-xs text-muted-foreground">
                Puedes cambiarlo debajo del mensaje. El router gratuito puede tener límites y
                disponibilidad variable.
              </p>
            </section>
            <section>
              <h3 className="font-semibold text-primary">Tres espacios, sin mezclar contexto</h3>
              <p className="text-muted-foreground">
                Simulación de usuarios, no cuentas reales. Cada espacio mantiene una conversación
                independiente en memoria. Recargar o cerrar elimina todos los mensajes; no se
                guardan en Lovable Cloud.
              </p>
            </section>
            <section>
              <h3 className="font-semibold text-primary">Respuestas responsables</h3>
              <p className="text-muted-foreground">
                Las instrucciones del modelo prohíben inventar hechos y fuentes, piden reconocer
                incertidumbre y solicitar contexto. Las respuestas sensibles incluyen un
                recordatorio de verificación. Estas medidas reducen riesgos, pero no garantizan
                exactitud.
              </p>
            </section>
            <section>
              <h3 className="font-semibold text-primary">Conexión y privacidad</h3>
              <p className="text-muted-foreground">
                La clave permanece en el servidor. Solo el contexto del espacio activo se envía a
                OpenRouter para responder. No compartas contraseñas ni datos sensibles. Matilda no
                navega por internet.
              </p>
            </section>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={clearDialog} onOpenChange={setClearDialog}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle>¿Empezar de nuevo?</DialogTitle>
            <DialogDescription>
              Se eliminarán los mensajes de {user.name}. Los otros espacios no cambiarán. Esta
              acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-2 flex justify-end gap-2">
            <button
              onClick={() => setClearDialog(false)}
              className="rounded-lg border border-border px-4 py-2 text-xs"
            >
              Cancelar
            </button>
            <button
              disabled={busy}
              onClick={() => {
                patch(active, { messages: [], draft: "", error: null });
                setClearDialog(false);
              }}
              className="rounded-lg bg-primary px-4 py-2 text-xs text-primary-foreground disabled:opacity-50"
            >
              Limpiar conversación
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
