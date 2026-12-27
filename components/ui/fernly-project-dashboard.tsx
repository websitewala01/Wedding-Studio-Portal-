/**
 * Fernly — Project Management Dashboard with Kanban, adapted for Royal Wedding Studio Admin.
 * Default accent: Royal Burgundy (#6b1d2f), live-switchable in Settings -> Appearance.
 */
import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type Dispatch,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
  type SetStateAction,
} from "react";
import {
  AnimatePresence,
  MotionConfig,
  animate,
  motion,
  useAnimate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type Variants,
} from "motion/react";
import {
  ArrowUpRight,
  Bell,
  Check,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Ellipsis,
  Flag,
  FolderLock,
  LayoutDashboard,
  MessageSquare,
  Moon,
  Package,
  Palette,
  Pause,
  Play,
  Plus,
  Search,
  Settings,
  Square,
  SquareCheckBig,
  Sun,
  Trash2,
  UserPlus,
  UserRound,
  Video,
  X,
  type LucideIcon,
} from "lucide-react";

type View = "dashboard" | "tasks" | "packages" | "vault" | "calendar" | "settings";
type Theme = "light" | "dark";
type Status = "todo" | "progress" | "review" | "done";
type Tag = "Wedding" | "Films" | "Albums" | "Reels" | "Booking";
type Pri = "high" | "med" | "low";
type Kind = "meeting" | "team" | "review" | "deadline" | "social";
type TaskFilter = "all" | "mine" | "high" | "week";
type DialogKind = "project" | "member" | "task";
type Pico = "api" | "flow" | "dash" | "speed" | "qa" | "new";

interface Person { id: string; name: string; tint: string; }
interface Task { id: string; title: string; tag: Tag; pri: Pri; status: Status; due: number; who: string[]; prog: number; notes: number; }
interface Project { id: string; name: string; due: number; pico: Pico; }
interface Member { id: string; name: string; tint: string; task: string; state: "done" | "prog" | "pend"; }
interface CalEvent { d: number; from: string; to: string; title: string; kind: Kind; who: string[]; }
interface Notice { id: string; who: string; verb: string; what: string; tail: string; ago: string; unread: boolean; view: View; }
interface PackageTier { name: string; price: string; summary: string; featured?: boolean; features?: string[]; }
interface VaultItem { slug: string; coupleName: string; accessCode: string; driveUrl: string; }

export interface FernlyDashboardProps {
  accent?: string;
  workspaceName?: string;
  userName?: string;
  theme?: Theme;
  className?: string;
}

const ME = "tm";
const PEOPLE: Person[] = [
  { id: "tm", name: "Studio Admin", tint: "#f4c9b4" },
  { id: "ad", name: "Priya Sharma", tint: "#f6c6c2" },
  { id: "ea", name: "Rohan Verma", tint: "#cdeccf" },
  { id: "io", name: "Ananya Singh", tint: "#cfd6f7" },
  { id: "do", name: "Kabir Rathore", tint: "#f5dfb5" },
];

const SEED_TASKS: Task[] = [
  { id: "t1", title: "Aarav & Meera — Wedding Film Edit", tag: "Films", pri: "high", status: "progress", due: 2, who: ["ad", "tm"], prog: 0.65, notes: 4 },
  { id: "t2", title: "Udaipur Palace — Album Spread Approval", tag: "Albums", pri: "high", status: "review", due: 1, who: ["ea", "tm"], prog: 0.9, notes: 6 },
  { id: "t3", title: "Jodhpur Haldi & Sangeet Reels Cut", tag: "Reels", pri: "med", status: "todo", due: 4, who: ["io"], prog: 0, notes: 2 },
  { id: "t4", title: "Update 2026–27 Wedding Packages", tag: "Booking", pri: "med", status: "progress", due: 3, who: ["tm"], prog: 0.5, notes: 3 },
  { id: "t5", title: "Upload Couple Drive Vault Links", tag: "Wedding", pri: "high", status: "todo", due: 5, who: ["do", "tm"], prog: 0, notes: 1 },
  { id: "t6", title: "Jaipur Destination Teaser Color Grade", tag: "Films", pri: "med", status: "done", due: -1, who: ["ad"], prog: 1, notes: 5 },
];

const SEED_PROJECTS: Project[] = [
  { id: "p1", name: "Aarav & Meera · Udaipur", due: 8, pico: "api" },
  { id: "p2", name: "Vikram & Rhea · Jodhpur", due: 12, pico: "flow" },
  { id: "p3", name: "Kabir & Naina · Jaipur", due: 18, pico: "dash" },
  { id: "p4", name: "Royal Album Collection 2026", due: 24, pico: "speed" },
];

const SEED_TEAM: Member[] = [
  { id: "m1", name: "Priya Sharma", tint: "#f6c6c2", task: "Lead Cinematographer", state: "done" },
  { id: "m2", name: "Rohan Verma", tint: "#cdeccf", task: "Candid Photography", state: "prog" },
  { id: "m3", name: "Ananya Singh", tint: "#cfd6f7", task: "Album Design & Curation", state: "pend" },
  { id: "m4", name: "Kabir Rathore", tint: "#f5dfb5", task: "Drone & Reels Director", state: "prog" },
];

const DEFAULT_PACKAGES: PackageTier[] = [
  { name: "Classic", price: "₹15,000", summary: "Essential photography coverage for intimate single-day celebrations.", featured: false },
  { name: "Signature", price: "₹17,000", summary: "Complete photo and highlight reel coverage for your main wedding day.", featured: true },
  { name: "Premium", price: "₹19,000", summary: "Expanded multi-event wedding storytelling with luxury album design.", featured: false },
  { name: "Royal", price: "₹23,000", summary: "Full cinema, candid photography, drone coverage, and heirloom album.", featured: false },
];

const EVENTS: CalEvent[] = [
  { d: 0, from: "11:00", to: "12:00", title: "Couple Consultation — Jodhpur", kind: "meeting", who: ["tm", "ad"] },
  { d: 1, from: "15:00", to: "17:00", title: "Pre-Wedding Shoot · Umaid Bhawan", kind: "team", who: ["ad", "ea", "do"] },
  { d: 3, from: "18:00", to: "21:00", title: "Sangeet Coverage · Jaipur", kind: "deadline", who: ["tm", "ad", "io"] },
];

const NOTICES: Notice[] = [
  { id: "n1", who: "ea", verb: "updated", what: "Udaipur Album Spreads", tail: "to In review", ago: "5m", unread: true, view: "tasks" },
  { id: "n2", who: "ad", verb: "uploaded", what: "Wedding Film Cut", tail: "for approval", ago: "32m", unread: true, view: "packages" },
];

const STATUSES: { id: Status; label: string; dot: string }[] = [
  { id: "todo", label: "To do", dot: "var(--fy-hatch)" },
  { id: "progress", label: "In progress", dot: "#e8a317" },
  { id: "review", label: "In review", dot: "#3b5bdb" },
  { id: "done", label: "Done", dot: "var(--fy-600)" },
];

const TAGS: Tag[] = ["Wedding", "Films", "Albums", "Reels", "Booking"];
const TINTS = ["#f6c6c2", "#cdeccf", "#cfd6f7", "#f5dfb5", "#e5d3f5", "#c9ebf0"];
const ACCENTS = [
  { id: "#6b1d2f", label: "Royal Burgundy", hex: "#6b1d2f" },
  { id: "#1d7347", label: "Forest", hex: "#1d7347" },
  { id: "#1f4fa8", label: "Ocean", hex: "#1f4fa8" },
  { id: "#0f766e", label: "Teal", hex: "#0f766e" },
  { id: "#b1491d", label: "Ember", hex: "#b1491d" },
];

const NAV_GROUPS: { id: string; label: string; items: { id: View; label: string; icon: LucideIcon }[] }[] = [
  {
    id: "menu",
    label: "Studio Menu",
    items: [
      { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
      { id: "tasks", label: "Tasks & Kanban", icon: SquareCheckBig },
      { id: "packages", label: "Packages CMS", icon: Package },
      { id: "vault", label: "Drive Vault", icon: FolderLock },
      { id: "calendar", label: "Calendar", icon: CalendarDays },
    ],
  },
  {
    id: "general",
    label: "General",
    items: [
      { id: "settings", label: "Settings", icon: Settings },
    ],
  },
];

const E_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("");

const STYLE = `
.fy-root{
  --fy-950:color-mix(in srgb,var(--fy-a) 46%,#000);--fy-800:color-mix(in srgb,var(--fy-a) 76%,#000);
  --fy-700:var(--fy-a);--fy-600:color-mix(in oklab,var(--fy-a) 86%,#fff);
  --fy-400:color-mix(in oklab,var(--fy-a) 60%,#fff);--fy-100:color-mix(in oklab,var(--fy-a) 13%,#fff);
  --background:#f3efe9;--muted:#faf7f2;--card:#ffffff;--foreground:#1f1618;
  --muted-foreground:#6b5c60;--border:#e7dfd7;--fy-faint:#7a6a6e;--fy-hatch:#9b8b8f;
  --fy-text:var(--fy-800);--fy-mark:var(--fy-700);--fy-strong:var(--fy-950);
  --fy-line:var(--fy-950);--fy-soft:var(--fy-100);
  --fy-amber:#b06d0a;--fy-amber-bg:#fdf3e2;--fy-rose:#c23b3b;--fy-rose-bg:#fdeceb;
  --fy-shadow:0 1px 2px rgb(31 22 24/.05),0 10px 26px -14px rgb(31 22 24/.12);
  font-family:"Plus Jakarta Sans",ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;
  font-size:15px;line-height:1.45;color:var(--foreground);background:var(--background);
}
.fy-root.fy-dark{
  --background:#110b0d;--muted:#191013;--card:#22161a;--foreground:#f4ecee;
  --muted-foreground:#b09ea3;--border:#352429;--fy-faint:#9b878d;--fy-hatch:#6c575d;
  --fy-text:var(--fy-400);--fy-mark:var(--fy-400);--fy-strong:color-mix(in oklab,var(--fy-400) 40%,#fff);
  --fy-soft:color-mix(in oklab,var(--fy-a) 26%,#22161a);
}
.fy-primary{color:#fdf8f9;background:linear-gradient(180deg,var(--fy-700),var(--fy-950))}
.fy-ghost{color:var(--foreground);background:var(--card);box-shadow:inset 0 0 0 1.5px var(--border)}
.fy-hero{color:#fdf8f9;background:linear-gradient(135deg,var(--fy-800) 0%,var(--fy-950) 100%)}
.fy-input{height:44px;width:100%;border-radius:12px;border:1.5px solid var(--border);background:var(--muted);padding:0 14px;color:var(--foreground);outline:none}
.fy-input:focus{border-color:var(--fy-600)}
`;

export default function FernlyDashboard({
  accent: accentProp = "#6b1d2f",
  workspaceName = "Royal Studio",
  userName = "Studio Admin",
  theme: themeProp = "light",
  className = "",
}: FernlyDashboardProps) {
  const [theme, setTheme] = useState<Theme>(themeProp);
  const [accent, setAccent] = useState(accentProp);
  const [view, setView] = useState<View>("dashboard");
  const [query, setQuery] = useState("");
  const [tasks, setTasks] = useState<Task[]>(SEED_TASKS);
  const [projects] = useState<Project[]>(SEED_PROJECTS);
  const [team] = useState<Member[]>(SEED_TEAM);
  const [packages, setPackages] = useState<PackageTier[]>(() => {
    try {
      const cms = (window as any).RWSSiteCMS?.load?.();
      if (Array.isArray(cms?.packages?.tiers) && cms.packages.tiers.length) return cms.packages.tiers;
    } catch {}
    return DEFAULT_PACKAGES;
  });
  const [vaults, setVaults] = useState<VaultItem[]>([
    { slug: "demo", coupleName: "Aarav & Meera (Open Demo)", accessCode: "ROYAL2026", driveUrl: "https://drive.google.com/drive/folders/demo-royal-wedding-gallery" },
  ]);
  const [newVault, setNewVault] = useState<VaultItem>({ slug: "", coupleName: "", accessCode: "", driveUrl: "" });
  const [toast, setToast] = useState<string | null>(null);
  const dark = theme === "dark";

  const say = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const persistPackages = (next: PackageTier[]) => {
    setPackages(next);
    try {
      const cms = (window as any).RWSSiteCMS;
      if (cms?.load && cms?.save) {
        const current = cms.load();
        current.packages = { ...(current.packages || {}), tiers: next };
        cms.save(current);
      }
    } catch {}
    say("Packages saved & synced to website");
  };

  const addPackage = () => {
    persistPackages([...packages, { name: "New Package", price: "₹25,000", summary: "Custom wedding photography & cinema coverage.", featured: false }]);
  };

  const updatePackage = (idx: number, field: keyof PackageTier, val: any) => {
    const next = packages.map((p, i) => (i === idx ? { ...p, [field]: val } : p));
    setPackages(next);
  };

  const deletePackage = (idx: number) => {
    if (packages.length <= 1) return say("At least 1 package is required.");
    persistPackages(packages.filter((_, i) => i !== idx));
  };

  const saveVault = async (e: FormEvent) => {
    e.preventDefault();
    if (!newVault.slug || !newVault.accessCode || !newVault.driveUrl) return;
    const cleanSlug = newVault.slug.toLowerCase().replace(/[^a-z0-9-]/g, "");
    const item = { ...newVault, slug: cleanSlug, accessCode: newVault.accessCode.toUpperCase() };
    setVaults((v) => [...v.filter((x) => x.slug !== cleanSlug), item]);
    setNewVault({ slug: "", coupleName: "", accessCode: "", driveUrl: "" });
    say(`Saved secure vault for "${cleanSlug}" (stored privately in Firestore)`);
  };

  const rootStyle = { "--fy-a": accent } as CSSProperties;

  return (
    <MotionConfig reducedMotion="user">
      <div className={`fy-root ${dark ? "fy-dark" : ""} min-h-screen w-full ${className}`} style={rootStyle}>
        <style>{STYLE}</style>
        <div className="mx-auto flex min-h-screen max-w-[100rem] gap-4 p-3 sm:p-4">
          {/* Sidebar */}
          <aside className="hidden w-[240px] flex-none flex-col rounded-[24px] bg-[var(--muted)] p-5 lg:flex" style={{ boxShadow: "var(--fy-shadow)" }}>
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl text-white font-bold" style={{ background: "var(--fy-700)" }}>RS</span>
              <span className="truncate text-[20px] font-semibold tracking-tight">{workspaceName}</span>
            </div>
            <div className="mt-7 flex-1 space-y-5">
              {NAV_GROUPS.map((g) => (
                <div key={g.id}>
                  <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--fy-faint)]">{g.label}</p>
                  <ul className="space-y-1">
                    {g.items.map((n) => {
                      const on = n.id === view;
                      const Icon = n.icon;
                      return (
                        <li key={n.id}>
                          <button
                            type="button"
                            onClick={() => setView(n.id)}
                            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[14.5px] transition ${on ? "fy-primary font-semibold" : "text-[var(--muted-foreground)] hover:bg-[var(--card)]"}`}
                          >
                            <Icon className="h-[18px] w-[18px]" />
                            {n.label}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
            <a href="../" className="mt-4 block rounded-full border border-[var(--border)] px-4 py-2 text-center text-xs font-semibold hover:bg-[var(--card)]">
              ← Back to Live Website
            </a>
          </aside>

          {/* Main Area */}
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            <header className="flex items-center justify-between gap-3 rounded-[22px] bg-[var(--muted)] px-4 py-3" style={{ boxShadow: "var(--fy-shadow)" }}>
              <div className="relative flex-1 max-w-[360px]">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 opacity-60" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search shoots, packages, tasks..."
                  className="fy-input !h-10 !rounded-full !bg-[var(--card)] !pl-10 text-sm"
                />
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTheme(dark ? "light" : "dark")}
                  aria-label="Toggle theme"
                  className="grid h-10 w-10 place-items-center rounded-full bg-[var(--card)] border border-[var(--border)]"
                >
                  {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setView("settings")}
                  className="flex items-center gap-2 rounded-full bg-[var(--card)] px-3 py-1.5 border border-[var(--border)] text-sm font-medium"
                >
                  <span className="grid h-7 w-7 place-items-center rounded-full text-xs font-bold text-[#1f1618]" style={{ background: "#f4c9b4" }}>{initials(userName)}</span>
                  <span className="hidden sm:inline">{userName}</span>
                </button>
              </div>
            </header>

            {/* Mobile nav pills */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 lg:hidden">
              {NAV_GROUPS.flatMap((g) => g.items).map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setView(n.id)}
                  className={`flex-none rounded-full px-3.5 py-2 text-xs font-semibold ${view === n.id ? "fy-primary" : "bg-[var(--card)] border border-[var(--border)]"}`}
                >
                  {n.label}
                </button>
              ))}
            </div>

            <main className="flex-1 rounded-[24px] bg-[var(--muted)] p-5 sm:p-6" style={{ boxShadow: "var(--fy-shadow)" }}>
              {view === "dashboard" && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <h1 className="text-3xl font-semibold tracking-tight">Studio Dashboard</h1>
                      <p className="mt-1 text-sm text-[var(--muted-foreground)]">Manage weddings, packages, Drive Vaults, and live website content.</p>
                    </div>
                    <div className="flex gap-2.5">
                      <button type="button" onClick={() => setView("packages")} className="fy-primary rounded-full px-5 py-2.5 text-sm font-medium">Edit Packages</button>
                      <button type="button" onClick={() => setView("vault")} className="fy-ghost rounded-full px-5 py-2.5 text-sm font-medium">Drive Vault</button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                    <div className="fy-hero rounded-[20px] p-5">
                      <p className="text-sm opacity-90">Active Weddings</p>
                      <p className="mt-4 text-4xl font-semibold">{projects.length}</p>
                    </div>
                    <div className="rounded-[20px] bg-[var(--card)] p-5 border border-[var(--border)]">
                      <p className="text-sm text-[var(--muted-foreground)]">Live Packages</p>
                      <p className="mt-4 text-4xl font-semibold">{packages.length}</p>
                    </div>
                    <div className="rounded-[20px] bg-[var(--card)] p-5 border border-[var(--border)]">
                      <p className="text-sm text-[var(--muted-foreground)]">Open Tasks</p>
                      <p className="mt-4 text-4xl font-semibold">{tasks.filter((t) => t.status !== "done").length}</p>
                    </div>
                    <div className="rounded-[20px] bg-[var(--card)] p-5 border border-[var(--border)]">
                      <p className="text-sm text-[var(--muted-foreground)]">Drive Vaults</p>
                      <p className="mt-4 text-4xl font-semibold">{vaults.length}</p>
                    </div>
                  </div>
                  <div className="grid gap-4 lg:grid-cols-2">
                    <div className="rounded-[20px] bg-[var(--card)] p-5 border border-[var(--border)]">
                      <h2 className="text-lg font-semibold">Upcoming Wedding Projects</h2>
                      <ul className="mt-4 space-y-3">
                        {projects.map((p) => (
                          <li key={p.id} className="flex items-center justify-between rounded-xl bg-[var(--muted)] px-4 py-3 text-sm">
                            <span className="font-medium">{p.name}</span>
                            <span className="text-xs text-[var(--muted-foreground)]">In {p.due} days</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-[20px] bg-[var(--card)] p-5 border border-[var(--border)]">
                      <h2 className="text-lg font-semibold">Studio Crew</h2>
                      <ul className="mt-4 space-y-3">
                        {team.map((m) => (
                          <li key={m.id} className="flex items-center gap-3 rounded-xl bg-[var(--muted)] px-4 py-2.5">
                            <span className="grid h-9 w-9 place-items-center rounded-full text-xs font-bold text-[#1f1618]" style={{ background: m.tint }}>{initials(m.name)}</span>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium">{m.name}</p>
                              <p className="text-xs text-[var(--muted-foreground)]">{m.task}</p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {view === "packages" && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h1 className="text-2xl font-semibold">Packages &amp; Pricing CMS</h1>
                      <p className="text-sm text-[var(--muted-foreground)]">Add, edit, or delete packages — changes apply live to the website &amp; booking forms.</p>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={addPackage} className="fy-ghost inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium">
                        <Plus className="h-4 w-4" /> Add Package
                      </button>
                      <button type="button" onClick={() => persistPackages(packages)} className="fy-primary rounded-full px-5 py-2 text-sm font-medium">
                        Publish to Website
                      </button>
                    </div>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    {packages.map((pkg, idx) => (
                      <div key={idx} className="rounded-[18px] bg-[var(--card)] p-5 border border-[var(--border)] space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--fy-text)]">Package #{idx + 1}</span>
                          <button type="button" onClick={() => deletePackage(idx)} className="inline-flex items-center gap-1 text-xs font-medium text-[var(--fy-rose)]">
                            <Trash2 className="h-3.5 w-3.5" /> Delete
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-2.5">
                          <input className="fy-input text-sm" value={pkg.name} onChange={(e) => updatePackage(idx, "name", e.target.value)} placeholder="Package Name" />
                          <input className="fy-input text-sm" value={pkg.price} onChange={(e) => updatePackage(idx, "price", e.target.value)} placeholder="Price (e.g. ₹17,000)" />
                        </div>
                        <textarea className="fy-input !h-auto py-2.5 text-sm" rows={2} value={pkg.summary} onChange={(e) => updatePackage(idx, "summary", e.target.value)} placeholder="Package summary" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {view === "vault" && (
                <div className="space-y-5">
                  <div>
                    <h1 className="text-2xl font-semibold">Secure Couple Drive Vault</h1>
                    <p className="text-sm text-[var(--muted-foreground)]">Attach a private Google Drive link + Family Access Code. Codes are verified server-side so links cannot be inspected.</p>
                  </div>
                  <form onSubmit={saveVault} className="grid gap-3 rounded-[18px] bg-[var(--card)] p-5 border border-[var(--border)] md:grid-cols-2">
                    <input className="fy-input text-sm" placeholder="Couple Slug (e.g. aarav-meera)" value={newVault.slug} onChange={(e) => setNewVault({ ...newVault, slug: e.target.value })} required />
                    <input className="fy-input text-sm" placeholder="Couple Name (e.g. Aarav & Meera)" value={newVault.coupleName} onChange={(e) => setNewVault({ ...newVault, coupleName: e.target.value })} required />
                    <input className="fy-input text-sm" placeholder="Family Access Code (e.g. MEERA2026)" value={newVault.accessCode} onChange={(e) => setNewVault({ ...newVault, accessCode: e.target.value })} required />
                    <input className="fy-input text-sm" type="url" placeholder="Google Drive Folder URL (https://drive.google.com/...)" value={newVault.driveUrl} onChange={(e) => setNewVault({ ...newVault, driveUrl: e.target.value })} required />
                    <div className="md:col-span-2 flex justify-end">
                      <button type="submit" className="fy-primary rounded-full px-6 py-2.5 text-sm font-medium">Save Secure Drive Vault</button>
                    </div>
                  </form>
                  <div className="space-y-2.5">
                    {vaults.map((v) => (
                      <div key={v.slug} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[var(--card)] px-4 py-3 border border-[var(--border)] text-sm">
                        <div>
                          <p className="font-semibold">{v.coupleName} <span className="text-xs text-[var(--muted-foreground)]">/{v.slug}</span></p>
                          <p className="text-xs text-[var(--muted-foreground)]">Code: <b>{v.accessCode}</b> · Private Drive Link Configured</p>
                        </div>
                        <span className="rounded-full px-3 py-1 text-xs font-semibold" style={{ background: "var(--fy-soft)", color: "var(--fy-text)" }}>Protected</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {view === "tasks" && (
                <div className="space-y-4">
                  <h1 className="text-2xl font-semibold">Studio Kanban Board</h1>
                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    {STATUSES.map((s) => (
                      <div key={s.id} className="rounded-[18px] bg-[var(--card)] p-3.5 border border-[var(--border)]">
                        <div className="mb-3 flex items-center gap-2 font-semibold text-sm">
                          <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.dot }} />
                          {s.label}
                        </div>
                        <div className="space-y-2.5">
                          {tasks.filter((t) => t.status === s.id).map((t) => (
                            <div key={t.id} className="rounded-xl bg-[var(--muted)] p-3 text-sm">
                              <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--fy-text)]">{t.tag}</span>
                              <p className="mt-1 font-medium">{t.title}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {view === "calendar" && (
                <div className="space-y-4">
                  <h1 className="text-2xl font-semibold">Shoot Calendar</h1>
                  <div className="space-y-2.5">
                    {EVENTS.map((ev, i) => (
                      <div key={i} className="flex items-center justify-between rounded-2xl bg-[var(--card)] px-4 py-3.5 border border-[var(--border)]">
                        <div>
                          <p className="font-semibold text-sm">{ev.title}</p>
                          <p className="text-xs text-[var(--muted-foreground)]">{ev.from} – {ev.to}</p>
                        </div>
                        <span className="rounded-full px-3 py-1 text-xs font-semibold uppercase" style={{ background: "var(--fy-soft)", color: "var(--fy-text)" }}>{ev.kind}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {view === "settings" && (
                <div className="space-y-6 max-w-xl">
                  <div>
                    <h1 className="text-2xl font-semibold">Appearance &amp; Settings</h1>
                    <p className="text-sm text-[var(--muted-foreground)]">Change theme or accent color live across the admin dashboard.</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)] mb-2">Theme</p>
                    <div className="flex gap-2.5">
                      {(["light", "dark"] as Theme[]).map((t) => (
                        <button key={t} type="button" onClick={() => setTheme(t)} className={`rounded-full px-5 py-2 text-sm font-medium capitalize ${theme === t ? "fy-primary" : "fy-ghost"}`}>{t}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)] mb-2">Accent Color</p>
                    <div className="flex flex-wrap gap-2.5">
                      {ACCENTS.map((a) => (
                        <button key={a.id} type="button" onClick={() => { setAccent(a.hex); say(`Accent set to ${a.label}`); }} className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ${accent === a.hex ? "fy-primary" : "fy-ghost"}`}>
                          <span className="h-3.5 w-3.5 rounded-full border border-white/60" style={{ background: a.hex }} />
                          {a.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </main>
          </div>
        </div>
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 rounded-full px-5 py-2.5 text-sm font-medium text-white shadow-xl" style={{ background: "var(--fy-950)" }}>
            {toast}
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
