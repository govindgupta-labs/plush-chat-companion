import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  SignInButton,
  SignUpButton,
  SignOutButton,
  ManageAccountButton,
} from "@lovable.dev/lovable-auth-js";
import { lovable } from "@/integrations/lovable-client";
import {
  Home,
  Shapes,
  PencilLine,
  LayoutTemplate,
  Folder,
  FileText,
  BriefcaseBusiness,
  Heart,
  ArrowRightLeft,
  Settings,
  Search,
  Bell,
  ChevronDown,
  ArrowUpRight,
  ArrowRight,
  Plus,
  Crown,
  Layers,
  X,
  Minus,
  Maximize2,
  MessageCircle,
  Copy,
  Bookmark,
  Send,
  Menu,
  Check,
  WandSparkles,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
import { categories, tools } from "@/lib/catalog";
import {
  getConversation,
  getPrompts,
  savePrompt,
  editPrompt,
  removePrompt,
} from "@/lib/workspace.functions";
import { chatMessageSchema, type ChatMessage } from "@/lib/chat-schema";
import govind from "@/assets/govind-plush.png.asset.json";
import { z } from "zod";

const nav = [
  { name: "Dashboard", slug: "", icon: Home },
  { name: "AI Tools", slug: "tools", icon: Shapes },
  { name: "Prompt Writer", slug: "prompt-writer", icon: PencilLine },
  { name: "Prompt Templates", slug: "templates", icon: LayoutTemplate },
  { name: "My Prompt Library", slug: "library", icon: Folder },
  { name: "My Documents", slug: "documents", icon: FileText },
  { name: "AI Job Finder", slug: "jobs", icon: BriefcaseBusiness },
  { name: "Favourites", slug: "favourites", icon: Heart },
  { name: "Compare Tools", slug: "compare", icon: ArrowRightLeft },
  { name: "Settings", slug: "settings", icon: Settings },
];

function AuthControls({ compact = false }: { compact?: boolean }) {
  const { data: session } = lovable.auth.useSession();
  const router = useRouter();
  const [error, setError] = useState("");
  if (session)
    return (
      <div className="account-controls">
        <ManageAccountButton client={lovable.auth} locale="en" onError={(e) => setError(e.message)}>
          <button className="account-button">
            <span className="user-avatar">{(session.user.name ?? "Creator").slice(0, 1)}</span>
            <span>{session.user.name ?? session.user.email ?? "Creator"}</span>
            <ChevronDown size={14} />
          </button>
        </ManageAccountButton>
        {!compact && (
          <SignOutButton
            client={lovable.auth}
            callbackURL="/"
            onSignedOut={() => {
              void router.invalidate();
            }}
          >
            <Button variant="outline">Sign out</Button>
          </SignOutButton>
        )}
        {error && <p role="alert">{error}</p>}
      </div>
    );
  return (
    <div className="account-controls">
      <SignInButton
        client={lovable.auth}
        locale="en"
        callbackURL="/"
        errorCallbackURL="/"
        onSignedIn={() => {
          void router.invalidate();
        }}
        onError={(e) => setError(e.message)}
      >
        <Button variant={compact ? "ghost" : "outline"}>Sign in</Button>
      </SignInButton>
      {!compact && (
        <SignUpButton
          client={lovable.auth}
          locale="en"
          callbackURL="/"
          errorCallbackURL="/"
          onSignedIn={() => {
            void router.invalidate();
          }}
          onError={(e) => setError(e.message)}
        >
          <Button>Create account</Button>
        </SignUpButton>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

export function CreativeHub({
  section = "",
  authError = "",
}: {
  section?: string;
  authError?: string;
}) {
  const [chatOpen, setChatOpen] = useState(false);
  const [chatExpanded, setChatExpanded] = useState(false);
  const [initialPrompt, setInitialPrompt] = useState("");
  const [mobileNav, setMobileNav] = useState(false);
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [proOpen, setProOpen] = useState(false);
  const { data: session } = lovable.auth.useSession();
  const openChat = (prompt = "") => {
    setInitialPrompt(prompt);
    setChatOpen(true);
  };
  const selected = nav.find((item) => item.slug === section)?.name ?? "AI Creative Hub";
  const filteredTools = tools.filter((tool) =>
    `${tool.name} ${tool.category} ${tool.description}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(search.toLowerCase()),
  );
  const templatePrompts = [
    "Create a cinematic product video",
    "Write an engaging LinkedIn post",
    "Design a minimal portfolio website",
    "Create a professional product photo",
    "Outline a pitch deck",
    "Improve my professional resume",
  ];
  return (
    <div className="hub-shell">
      <aside className={`hub-sidebar ${mobileNav ? "mobile-open" : ""}`}>
        <Link to="/" className="brand">
          <span className="brand-mark">A</span>
          <span>
            <strong>AI Creative Hub</strong>
            <small>Discover · Create · Innovate</small>
          </span>
        </Link>
        <div className="nav-caption">WORKSPACE</div>
        <nav aria-label="Main navigation">
          {nav.map((item, index) => (
            <div key={item.slug}>
              {index === 7 && <div className="nav-divider" />}
              {item.slug === "" ? (
                <Link
                  to="/"
                  className={`nav-item ${section === "" ? "active" : ""}`}
                  onClick={() => setMobileNav(false)}
                >
                  <item.icon size={19} />
                  {item.name}
                </Link>
              ) : (
                <Link
                  to="/$section"
                  params={{ section: item.slug }}
                  className={`nav-item ${section === item.slug ? "active" : ""}`}
                  onClick={() => setMobileNav(false)}
                >
                  <item.icon size={19} />
                  {item.name}
                  {item.slug === "jobs" && <span className="new-label">NEW</span>}
                </Link>
              )}
            </div>
          ))}
          <a className="nav-item" href="/storyboard.html" onClick={() => setMobileNav(false)}>
            <LayoutTemplate size={19} aria-hidden="true" />
            Storyboard Studio
          </a>
        </nav>
        <div className="sidebar-bottom">
          <div className="upgrade-box">
            <span className="crown-icon">
              <Crown size={22} />
            </span>
            <h3>A little more possibility.</h3>
            <p>Unlock your full creative potential with Pro.</p>
            <button onClick={() => setProOpen(true)}>
              Explore Pro <ArrowRight size={15} />
            </button>
          </div>
          <div className="sidebar-foot">
            <span className="tiny-status" /> All systems operational <span>v1.0</span>
          </div>
        </div>
      </aside>
      <div className="hub-body">
        <header className="hub-header">
          <button
            className="mobile-toggle"
            aria-label="Open navigation"
            onClick={() => setMobileNav(!mobileNav)}
          >
            <Menu />
          </button>
          <div className="global-search">
            <Search size={19} />
            <input
              aria-label="Search AI tools and categories"
              placeholder="Search AI tools, prompts, templates..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <kbd>⌘ K</kbd>
          </div>
          <div className="header-right">
            <button
              className="notification-button"
              aria-label="Notifications"
              onClick={() => setNotice("You’re all caught up. New updates will appear here.")}
            >
              <Bell size={21} />
              <span />
            </button>
            <div className="header-separator" />
            <AuthControls compact />
          </div>
        </header>
        <main className="main-content">
          {authError && (
            <div className="inline-notice" role="alert">
              Sign-in did not complete. {authError}
              <AuthControls />
            </div>
          )}
          {notice && (
            <div className="inline-notice" role="status">
              {notice}
              <button aria-label="Dismiss notification" onClick={() => setNotice("")}>
                <X size={16} />
              </button>
            </div>
          )}
          {section === "" ? (
            <>
              <div className="page-eyebrow">
                <span>YOUR CREATIVE WORKSPACE</span>
                <span className="date-label">
                  Let’s make something great today <span>✦</span>
                </span>
              </div>
              <section className="welcome-panel">
                <div className="welcome-copy">
                  <div className="welcome-badge">
                    <span className="tiny-status" /> A world of ideas, one workspace.
                  </div>
                  <h1>
                    Welcome to
                    <br />
                    <span>AI Creative Hub</span>
                    <span className="heading-dot">.</span>
                  </h1>
                  <p>
                    Your all-in-one space for AI tools, powerful prompts,
                    <br className="desktop-break" /> and your next big idea. Let’s bring it to life.
                  </p>
                  <button className="primary-cta" onClick={() => openChat()}>
                    Create with GOVIND <ArrowRight size={17} />
                  </button>
                  <div className="welcome-footnote">
                    <span className="mini-stars">✦</span> Less searching. More creating.
                  </div>
                </div>
                <div className="welcome-mascot">
                  <div className="orbit orbit-one" />
                  <div className="orbit orbit-two" />
                  <span className="decoration-star star-one">✧</span>
                  <span className="decoration-star star-two">✦</span>
                  <div className="mascot-speech">
                    <span>
                      Hey, I’m <strong>GOVIND</strong> <span>👋</span>
                    </span>
                    <p>
                      Your intelligent creative partner.
                      <br />
                      What will we create today?
                    </p>
                  </div>
                  <img
                    src={govind.url}
                    alt="GOVIND, your friendly cream plush creative companion"
                    fetchPriority="high"
                  />
                  <div className="mascot-name">
                    <span className="tiny-status" /> GOVIND <small>Always here to help</small>
                  </div>
                </div>
              </section>
              <div className="stats-row">
                <div>
                  <span className="stat-icon tone-purple">
                    <Layers />
                  </span>
                  <strong>
                    4 <small>Curated AI tools</small>
                  </strong>
                  <span className="stat-note">Your creative toolkit</span>
                </div>
                <div>
                  <span className="stat-icon tone-blue">
                    <LayoutTemplate />
                  </span>
                  <strong>
                    6 <small>Prompt starters</small>
                  </strong>
                  <span className="stat-note">Skip the blank page</span>
                </div>
                <div>
                  <span className="stat-icon tone-mint">
                    <Folder />
                  </span>
                  <strong>
                    12 <small>Creative categories</small>
                  </strong>
                  <span className="stat-note">Endless possibilities</span>
                </div>
              </div>
              <SectionHeading
                title="Explore AI Categories"
                description="Find the right tool for whatever’s on your mind."
                action={
                  <Link to="/$section" params={{ section: "tools" }}>
                    Explore all tools <ArrowRight size={15} />
                  </Link>
                }
              />
              <div className="category-grid">
                {filteredCategories.map((category) => (
                  <button
                    key={category.name}
                    className="category-card"
                    onClick={() => openChat(category.prompt)}
                  >
                    <span className={`category-icon tone-${category.tone}`}>
                      <category.icon size={23} />
                    </span>
                    <span>{category.name}</span>
                    <ArrowUpRight className="category-arrow" size={14} />
                  </button>
                ))}
              </div>
              <SectionHeading
                title="My Workspace"
                description="Your ideas. Your projects. All in one place."
              />
              <div className="workspace-grid">
                <button
                  className="workspace-new"
                  onClick={() => openChat("Help me generate a new professional prompt.")}
                >
                  <span>
                    <Plus size={25} />
                  </span>
                  <strong>
                    Generate a<br />
                    new prompt
                  </strong>
                  <ArrowUpRight size={17} />
                </button>
                {[
                  {
                    title: "My Prompt Library",
                    icon: Folder,
                    slug: "library",
                    subtitle: "Your best ideas, saved",
                  },
                  {
                    title: "My Documents",
                    icon: FileText,
                    slug: "documents",
                    subtitle: "Make every word count",
                  },
                  {
                    title: "Favourites",
                    icon: Heart,
                    slug: "favourites",
                    subtitle: "Tools you’ll love",
                  },
                  {
                    title: "Career Corner",
                    icon: BriefcaseBusiness,
                    slug: "jobs",
                    subtitle: "Your next chapter",
                  },
                ].map((item) => (
                  <Link
                    className="workspace-card"
                    key={item.slug}
                    to="/$section"
                    params={{ section: item.slug }}
                  >
                    <item.icon size={25} />
                    <strong>{item.title}</strong>
                    <small>{item.subtitle}</small>
                    <ArrowUpRight className="workspace-arrow" size={16} />
                  </Link>
                ))}
              </div>
              <SectionHeading
                title="A few tools we love"
                description="A good place to start something extraordinary."
                action={
                  <Link to="/$section" params={{ section: "tools" }}>
                    Browse tools <ArrowRight size={15} />
                  </Link>
                }
              />
              <ToolCards items={filteredTools} />
              <div className="bottom-banner">
                <span className="banner-symbol">✧</span>
                <div>
                  <strong>Big ideas start with a little conversation.</strong>
                  <p>Not sure where to begin? GOVIND will help you find your spark.</p>
                </div>
                <button onClick={() => openChat()}>
                  Let’s talk <MessageCircle size={17} />
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="section-breadcrumb">
                Workspace <span>/</span> {selected}
              </div>
              <SectionHeading
                title={selected}
                description={
                  section === "library"
                    ? "Keep your best prompts close. Reuse them whenever inspiration strikes."
                    : "A little inspiration for your next big idea."
                }
              />
              {section === "library" ? (
                <PromptLibrary openChat={openChat} />
              ) : section === "tools" || section === "compare" || section === "favourites" ? (
                <>
                  <div className="tool-filter">
                    <span>
                      <SlidersHorizontal size={16} /> Curated creative tools
                    </span>
                    <p>
                      {section === "favourites"
                        ? "Explore our hand-picked favourites."
                        : section === "compare"
                          ? "Compare each tool’s focus, then visit the one that fits your idea."
                          : "Choose a tool or ask GOVIND for a recommendation."}
                    </p>
                  </div>
                  <ToolCards items={filteredTools} />
                  <button
                    className="primary-cta mt-6"
                    onClick={() =>
                      openChat(
                        "Compare ChatGPT, Midjourney, Canva and Runway for my creative project.",
                      )
                    }
                  >
                    Help me choose <ArrowRight size={16} />
                  </button>
                </>
              ) : section === "settings" ? (
                <div className="settings-card">
                  <h3>Your creative account</h3>
                  <p>
                    {session
                      ? "Manage your account and sign-in preferences."
                      : "Sign in to keep your conversations and prompts available across devices."}
                  </p>
                  <AuthControls />
                </div>
              ) : (
                <div className="template-grid">
                  {(section === "jobs"
                    ? [
                        "Improve my resume",
                        "Write a tailored cover letter",
                        "Plan my freelance career",
                        "Prepare for a job interview",
                      ]
                    : section === "documents"
                      ? [
                          "Write a professional proposal",
                          "Improve an existing document",
                          "Create a project brief",
                          "Draft a business report",
                        ]
                      : templatePrompts
                  ).map((text, index) => (
                    <button key={text} className="template-card" onClick={() => openChat(text)}>
                      <span className="template-number">0{index + 1}</span>
                      <WandSparkles size={23} />
                      <h3>{text}</h3>
                      <p>Make it your own with GOVIND.</p>
                      <span>
                        Start creating <ArrowRight size={15} />
                      </span>
                    </button>
                  ))}
                </div>
              )}
              {section === "jobs" && (
                <p className="honest-note">
                  GOVIND offers career guidance. Live job listings require a connected job-search
                  service.
                </p>
              )}
              {section === "documents" && (
                <p className="honest-note">
                  Create document text in chat, then copy it or save it to your prompt library.
                </p>
              )}
            </>
          )}
        </main>
        <footer className="hub-footer">
          <span>Made for your next big idea.</span>
          <span>
            AI Creative Hub <span>·</span> Discover. Create. Innovate.
          </span>
        </footer>
      </div>
      {!chatOpen && (
        <div className="floating-assistant">
          <span>Got an idea? Let’s talk.</span>
          <button aria-label="Chat with GOVIND" onClick={() => openChat()}>
            <img src={govind.url} alt="" />
            <span className="assistant-online" />
          </button>
        </div>
      )}
      {chatOpen && (
        <div className={`chat-panel ${chatExpanded ? "expanded" : ""}`}>
          <div className="chat-header">
            <img src={govind.url} alt="" />
            <div>
              <strong>GOVIND</strong>
              <small>
                <span className="tiny-status" /> Your intelligent creative partner
              </small>
            </div>
            <button aria-label="Minimize chat" onClick={() => setChatOpen(false)}>
              <Minus size={18} />
            </button>
            <button aria-label="Expand chat" onClick={() => setChatExpanded(!chatExpanded)}>
              <Maximize2 size={15} />
            </button>
            <button aria-label="Close chat" onClick={() => setChatOpen(false)}>
              <X size={18} />
            </button>
          </div>
          <Chat initialPrompt={initialPrompt} />
        </div>
      )}
      <Dialog open={proOpen} onOpenChange={setProOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>A little more possibility</DialogTitle>
          </DialogHeader>
          <p>
            GOVIND and the creative workspace are available now. Paid Pro plans are not available
            yet.
          </p>
          <Button onClick={() => setProOpen(false)}>Keep creating</Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SectionHeading({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="section-heading">
      <div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}
function ToolCards({ items }: { items: typeof tools }) {
  return (
    <div className="tools-grid">
      {items.length ? (
        items.map((tool) => (
          <a className="tool-card" key={tool.name} href={tool.url} target="_blank" rel="noreferrer">
            <div>
              <span className={`tool-logo tone-${tool.tone}`}>{tool.letter}</span>
              <ArrowUpRight size={16} />
            </div>
            <h3>{tool.name}</h3>
            <small>{tool.category}</small>
            <p>{tool.description}</p>
            <span className="tool-tag">
              Explore tool <ArrowRight size={13} />
            </span>
          </a>
        ))
      ) : (
        <p>No matching tools. Try another search.</p>
      )}
    </div>
  );
}

function Chat({ initialPrompt }: { initialPrompt: string }) {
  const { data: session } = lovable.auth.useSession();
  const loadConversation = useServerFn(getConversation);
  const save = useServerFn(savePrompt);
  const queryClient = useQueryClient();
  const history = useQuery({
    queryKey: ["conversation", session?.user.id],
    queryFn: () => loadConversation(),
    enabled: !!session,
    retry: false,
  });
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState(initialPrompt);
  const [status, setStatus] = useState<"ready" | "submitted" | "streaming" | "error">("ready");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const textarea = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (history.data) setMessages(history.data);
  }, [history.data]);
  useEffect(() => {
    setInput(initialPrompt);
    textarea.current?.focus();
  }, [initialPrompt]);
  useEffect(() => {
    if (status === "ready" || status === "error") textarea.current?.focus();
  }, [status]);
  const saveMutation = useMutation({
    mutationFn: (text: string) =>
      save({
        data: { title: text.replace(/[#*]/g, "").slice(0, 70) || "Creative prompt", content: text },
      }),
    onSuccess: () => {
      setCopied("Saved to your library");
      void queryClient.invalidateQueries({ queryKey: ["prompts"] });
    },
    onError: (e) => setError(e.message),
  });
  const send = async (text: string) => {
    if (!session || !text.trim() || status === "submitted" || status === "streaming") return;
    setError("");
    setInput("");
    setStatus("submitted");
    const user: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      parts: [{ type: "text", text }],
    };
    const assistantId = crypto.randomUUID();
    setMessages((old) => [...old, user]);
    textarea.current?.focus();
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!response.ok) {
        const detail: { error?: string } = await response.json();
        throw new Error(detail.error ?? "GOVIND is unavailable. Please try again.");
      }
      if (!response.body) throw new Error("The response could not be read.");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let output = "";
      let done = false;
      const consume = (line: string) => {
        const event = z
          .object({
            type: z.string(),
            text: z.string().optional(),
            error: z.string().optional(),
            discard: z.boolean().optional(),
            messages: z.array(chatMessageSchema).optional(),
          })
          .parse(JSON.parse(line));
        if (event.type === "delta") {
          output += event.text ?? "";
          setStatus("streaming");
          const reply: ChatMessage = {
            id: assistantId,
            role: "assistant",
            parts: [{ type: "text", text: output }],
          };
          setMessages((old) => [...old.filter((item) => item.id !== assistantId), reply]);
        }
        if (event.type === "done" && event.messages) {
          setMessages(event.messages);
          queryClient.setQueryData(["conversation", session.user.id], event.messages);
          done = true;
        }
        if (event.type === "error") {
          if (event.discard) setMessages((old) => old.filter((item) => item.id !== assistantId));
          throw new Error(event.error ?? "Your reply could not be completed.");
        }
      };
      while (true) {
        const chunk = await reader.read();
        if (chunk.done) break;
        buffer += decoder.decode(chunk.value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) if (line) consume(line);
      }
      if (buffer) consume(buffer);
      if (!done) throw new Error("The reply ended before it could be saved.");
      setStatus("ready");
    } catch (e) {
      setError(e instanceof Error ? e.message : "GOVIND couldn’t reply.");
      setInput(text);
      setStatus("error");
    }
  };
  return (
    <>
      <Conversation className="chat-conversation">
        <ConversationContent className="chat-content">
          <div className="chat-welcome">
            <img src={govind.url} alt="GOVIND" />
            <h3>A little help. A lot of possibility.</h3>
            <p>
              Hi! I’m GOVIND, your personal AI creative assistant. I can help you find AI tools,
              write powerful prompts, create content and plan your next career move. What would you
              like to create today?
            </p>
          </div>
          {!session ? (
            <div className="chat-signin">
              <p>Sign in to chat and keep your ideas saved.</p>
              <AuthControls />
            </div>
          ) : (
            <>
              {history.isPending && <Shimmer>Loading your conversation...</Shimmer>}
              {history.error && <p role="alert">{history.error.message}</p>}
              {messages.length === 0 && (
                <div className="chat-suggestions">
                  {["Find AI tools", "Generate a prompt", "Write content", "Build a website"].map(
                    (text) => (
                      <button
                        key={text}
                        onClick={() => {
                          setInput(text);
                          textarea.current?.focus();
                        }}
                      >
                        {text}
                        <ArrowUpRight size={12} />
                      </button>
                    ),
                  )}
                </div>
              )}
              {messages.map((message) => (
                <Message from={message.role} key={message.id}>
                  <MessageContent>
                    {message.parts.map((part, index) => (
                      <MessageResponse key={index}>{part.text}</MessageResponse>
                    ))}
                  </MessageContent>
                  {message.role === "assistant" && (
                    <div className="message-actions">
                      <button
                        aria-label="Copy response"
                        onClick={() => {
                          void navigator.clipboard.writeText(
                            message.parts.map((part) => part.text).join("\n"),
                          );
                          setCopied("Copied response");
                        }}
                      >
                        <Copy size={13} /> Copy
                      </button>
                      <button
                        onClick={() =>
                          saveMutation.mutate(message.parts.map((part) => part.text).join("\n"))
                        }
                        disabled={saveMutation.isPending}
                      >
                        <Bookmark size={13} /> Save to library
                      </button>
                    </div>
                  )}
                </Message>
              ))}
              {status === "submitted" && <Shimmer>GOVIND is thinking...</Shimmer>}
            </>
          )}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>
      {error && (
        <p className="chat-error" role="alert">
          {error}
        </p>
      )}
      {copied && (
        <p className="chat-feedback" role="status">
          <Check size={12} />
          {copied}
        </p>
      )}
      <div className="chat-composer">
        <PromptInput onSubmit={({ text }) => send(text)}>
          <PromptInputTextarea
            ref={textarea}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask GOVIND anything creative..."
            aria-label="Message GOVIND"
            maxLength={12000}
            disabled={!session || history.isPending}
          />
          <PromptInputFooter>
            <span>
              Ideas start here <span>✦</span>
            </span>
            <PromptInputSubmit
              aria-label="Send message"
              status={status}
              disabled={
                !session ||
                !input.trim() ||
                status === "submitted" ||
                status === "streaming" ||
                history.isPending
              }
            >
              <Send size={16} />
            </PromptInputSubmit>
          </PromptInputFooter>
        </PromptInput>
        <small>AI can make mistakes. Keep a human eye on the details.</small>
      </div>
    </>
  );
}

function PromptLibrary({ openChat }: { openChat: (prompt?: string) => void }) {
  const { data: session } = lovable.auth.useSession();
  const queryClient = useQueryClient();
  const get = useServerFn(getPrompts);
  const save = useServerFn(savePrompt);
  const edit = useServerFn(editPrompt);
  const remove = useServerFn(removePrompt);
  const prompts = useQuery({
    queryKey: ["prompts", session?.user.id],
    queryFn: () => get(),
    enabled: !!session,
    retry: false,
  });
  const [editor, setEditor] = useState(false);
  const [id, setId] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const mutation = useMutation({
    mutationFn: () =>
      id ? edit({ data: { id, title, content } }) : save({ data: { title, content } }),
    onSuccess: () => {
      setEditor(false);
      void queryClient.invalidateQueries({ queryKey: ["prompts"] });
    },
    onError: (e) => setError(e.message),
  });
  const deletion = useMutation({
    mutationFn: (promptId: string) => remove({ data: { id: promptId } }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["prompts"] });
    },
    onError: (e) => setError(e.message),
  });
  if (!session)
    return (
      <div className="empty-workspace">
        <Folder size={36} />
        <h3>Your best ideas deserve a home.</h3>
        <p>Sign in to save and revisit your prompts on any device.</p>
        <AuthControls />
      </div>
    );
  return (
    <>
      <Button
        onClick={() => {
          setId("");
          setTitle("");
          setContent("");
          setEditor(true);
        }}
      >
        {" "}
        <Plus size={16} /> Add a prompt
      </Button>
      {prompts.isPending && <p>Loading your prompts...</p>}
      {(prompts.error || error) && <p role="alert">{prompts.error?.message ?? error}</p>}
      {prompts.data?.length === 0 && (
        <div className="empty-workspace">
          <Folder size={36} />
          <h3>A blank canvas for your best ideas.</h3>
          <p>Create a prompt with GOVIND, then save a response here.</p>
          <Button variant="outline" onClick={() => openChat("Help me create a reusable prompt.")}>
            Create with GOVIND
          </Button>
        </div>
      )}
      <div className="saved-grid">
        {prompts.data?.map((prompt) => (
          <article key={prompt.id} className="saved-card">
            <Bookmark size={20} />
            <h3>{prompt.title}</h3>
            <p>{prompt.content}</p>
            <div>
              <button onClick={() => openChat(`Improve this saved prompt:\n${prompt.content}`)}>
                Improve with GOVIND
              </button>
              <button
                aria-label={`Edit ${prompt.title}`}
                onClick={() => {
                  setId(prompt.id);
                  setTitle(prompt.title);
                  setContent(prompt.content);
                  setEditor(true);
                }}
              >
                <PencilLine size={16} />
              </button>
              <button
                aria-label={`Delete ${prompt.title}`}
                onClick={() => {
                  if (window.confirm("Delete this saved prompt?")) deletion.mutate(prompt.id);
                }}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </article>
        ))}
      </div>
      <Dialog open={editor} onOpenChange={setEditor}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{id ? "Edit prompt" : "Save a new prompt"}</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              mutation.mutate();
            }}
            className="prompt-editor"
          >
            <label>
              Title
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                maxLength={120}
              />
            </label>
            <label>
              Prompt
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
                maxLength={50000}
                rows={8}
              />
            </label>
            {error && <p role="alert">{error}</p>}
            <Button disabled={mutation.isPending}>
              {mutation.isPending ? "Saving..." : "Save prompt"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
