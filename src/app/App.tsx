import { useState, useEffect } from "react";
import { z } from "zod";
import {
  LayoutDashboard,
  Car,
  LogIn,
  LogOut,
  ParkingSquare,
  CreditCard,
  UserCircle,
  ChevronRight,
  Bell,
  Search,
  X,
  CheckCircle,
  AlertCircle,
  Info,
  Eye,
  EyeOff,
  Edit2,
  Trash2,
  Plus,
  TrendingUp,
  Clock,
  DollarSign,
  Menu,
  ChevronDown,
  Check,
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { api, ApiError, clearSession, getStoredToken, setSession } from "./services/api";

// ─── Types ────────────────────────────────────────────────────────────────────
type Screen =
  | "login"
  | "dashboard"
  | "vehicles"
  | "entry"
  | "exit"
  | "spaces"
  | "payments"
  | "profile";

type VehicleType = "Automóvil" | "Motocicleta" | "Camioneta" | "Bus";
type VehicleStatus = "Activo" | "Salió";

interface Vehicle {
  id: number;
  plate: string;
  type: VehicleType;
  entryTime: string;
  entryAt?: string;
  exitTime?: string;
  exitAt?: string;
  status: VehicleStatus;
  spaceId: string;
}

interface ParkingSpace {
  id: string;
  zone: string;
  number: number;
  occupied: boolean;
  vehiclePlate?: string;
}

interface Payment {
  id: number;
  plate: string;
  entryTime: string;
  exitTime: string;
  entryAt?: string;
  exitAt?: string;
  duration: string;
  durationMinutes?: number;
  amount: number;
  date: string;
  status: "Pagado" | "Pendiente";
}

interface ActivityLog {
  id: number;
  time: string;
  action: "Entrada" | "Salida" | "Pago" | "Actualización";
  plate: string;
  space?: string;
  createdAt: string;
}

interface DashboardData {
  summary: {
    vehiclesInside: number;
    totalSpaces: number;
    occupiedSpaces: number;
    availableSpaces: number;
    todayIncome: number;
    todayEntries: number;
    hourlyRate: number;
    occupancyPercentage: number;
  };
  weeklyIncome: { day: string; ingresos: number }[];
  recentActivity: ActivityLog[];
}

interface AdminProfile {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: "Administrador";
}

interface ExitPreview {
  vehicle: Vehicle;
  exitTime: string;
  exitAt: string;
  duration: string;
  durationMinutes: number;
  amount: number;
}

type AlertType = "success" | "error" | "info";
interface AlertMessage {
  type: AlertType;
  message: string;
}

// ─── Initial Data ─────────────────────────────────────────────────────────────
const initialVehicles: Vehicle[] = [
  { id: 1, plate: "ABC-123", type: "Automóvil", entryTime: "08:15", status: "Activo", spaceId: "A-01" },
  { id: 2, plate: "XYZ-456", type: "Motocicleta", entryTime: "09:30", status: "Activo", spaceId: "B-03" },
  { id: 3, plate: "DEF-789", type: "Camioneta", entryTime: "07:45", status: "Activo", spaceId: "A-05" },
  { id: 4, plate: "GHI-012", type: "Automóvil", entryTime: "10:00", status: "Activo", spaceId: "C-02" },
  { id: 5, plate: "JKL-345", type: "Automóvil", entryTime: "06:20", exitTime: "11:00", status: "Salió", spaceId: "A-02" },
  { id: 6, plate: "MNO-678", type: "Motocicleta", entryTime: "11:15", status: "Activo", spaceId: "B-01" },
];

const buildSpaces = (): ParkingSpace[] => {
  const spaces: ParkingSpace[] = [];
  const occupiedMap: Record<string, string> = {
    "A-01": "ABC-123", "A-05": "DEF-789", "B-03": "XYZ-456", "C-02": "GHI-012", "B-01": "MNO-678",
  };
  ["A", "B", "C"].forEach((zone) => {
    for (let i = 1; i <= 8; i++) {
      const id = `${zone}-${String(i).padStart(2, "0")}`;
      spaces.push({
        id,
        zone,
        number: i,
        occupied: !!occupiedMap[id],
        vehiclePlate: occupiedMap[id],
      });
    }
  });
  return spaces;
};

const initialPayments: Payment[] = [
  { id: 1, plate: "JKL-345", entryTime: "06:20", exitTime: "11:00", duration: "4h 40m", amount: 9300, date: "2026-07-02", status: "Pagado" },
  { id: 2, plate: "QRS-901", entryTime: "07:00", exitTime: "09:30", duration: "2h 30m", amount: 5000, date: "2026-07-02", status: "Pagado" },
  { id: 3, plate: "TUV-234", entryTime: "08:45", exitTime: "12:15", duration: "3h 30m", amount: 7000, date: "2026-07-01", status: "Pagado" },
  { id: 4, plate: "WXY-567", entryTime: "09:00", exitTime: "14:00", duration: "5h 00m", amount: 10000, date: "2026-07-01", status: "Pendiente" },
];

const weeklyData = [
  { day: "Lun", ingresos: 42000 },
  { day: "Mar", ingresos: 38000 },
  { day: "Mié", ingresos: 55000 },
  { day: "Jue", ingresos: 47000 },
  { day: "Vie", ingresos: 63000 },
  { day: "Sáb", ingresos: 71000 },
  { day: "Dom", ingresos: 31300 },
];

const loginFormSchema = z.object({
  email: z.string().trim().email("Ingresa un correo electrónico válido."),
  password: z.string().min(4, "La contraseña debe tener al menos 4 caracteres."),
});

const plateSchema = z.string().trim()
  .min(1, "La placa es requerida.")
  .transform((value) => value.toUpperCase())
  .refine((value) => /^[A-Z]{3}-\d{3}$/.test(value), "Formato inválido (ej: ABC-123).");

const entryFormSchema = z.object({
  plate: plateSchema,
  type: z.preprocess(
    (value) => value === "" ? undefined : value,
    z.enum(["Automóvil", "Motocicleta", "Camioneta", "Bus"], {
      required_error: "Selecciona el tipo de vehículo.",
      invalid_type_error: "Selecciona el tipo de vehículo.",
    }),
  ),
  spaceId: z.string().min(1, "Selecciona un espacio disponible."),
});

const profileFormSchema = z.object({
  name: z.string().trim().min(3, "El nombre debe tener al menos 3 caracteres."),
  email: z.string().trim().email("Ingresa un correo electrónico válido."),
  phone: z.string().trim().min(7, "El teléfono debe tener al menos 7 caracteres."),
});

const passwordFormSchema = z.object({
  currentPassword: z.string().min(1, "Ingresa tu contraseña actual."),
  newPassword: z.string().min(6, "La nueva contraseña debe tener al menos 6 caracteres."),
  confirmPassword: z.string().min(1, "Confirma la nueva contraseña."),
}).refine((value) => value.newPassword === value.confirmPassword, {
  path: ["confirmPassword"],
  message: "Las contraseñas no coinciden.",
});

// ─── Utility ──────────────────────────────────────────────────────────────────
function formatCurrency(amount: number) {
  return `$${amount.toLocaleString("es-CO")}`;
}

function getCurrentTime() {
  return new Date().toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit", hour12: false });
}

function getCurrentDate() {
  return new Date().toLocaleDateString("es-CO", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
}

function calcDuration(entry: string, exit: string) {
  const [eh, em] = entry.split(":").map(Number);
  const [xh, xm] = exit.split(":").map(Number);
  const diffMin = (xh * 60 + xm) - (eh * 60 + em);
  if (diffMin <= 0) return "—";
  const h = Math.floor(diffMin / 60);
  const m = diffMin % 60;
  return `${h}h ${m}m`;
}

function calcAmount(entry: string, exit: string) {
  const [eh, em] = entry.split(":").map(Number);
  const [xh, xm] = exit.split(":").map(Number);
  const diffMin = (xh * 60 + xm) - (eh * 60 + em);
  if (diffMin <= 0) return 0;
  const hours = Math.ceil(diffMin / 60);
  return hours * 2000;
}

function getErrorMessage(error: unknown, fallback: string) {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return fallback;
}

function getFirstZodError(error: z.ZodError) {
  return error.issues[0]?.message ?? "Revisa los datos del formulario.";
}

function getFieldErrors(error: z.ZodError) {
  return error.issues.reduce<Record<string, string>>((acc, issue) => {
    const field = String(issue.path[0] ?? "form");
    acc[field] = issue.message;
    return acc;
  }, {});
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "CA";
}

function getShortName(name: string) {
  const [first, second] = name.split(" ").filter(Boolean);
  return second ? `${first} ${second[0]}.` : first || "Carlos A.";
}

// ─── Alert Component ──────────────────────────────────────────────────────────
function Alert({ alert, onClose }: { alert: AlertMessage; onClose: () => void }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);

  const styles = {
    success: "bg-emerald-50 border-emerald-400 text-emerald-800",
    error: "bg-red-50 border-red-400 text-red-800",
    info: "bg-blue-50 border-blue-400 text-blue-800",
  };
  const icons = {
    success: <CheckCircle size={18} className="text-emerald-500 shrink-0" />,
    error: <AlertCircle size={18} className="text-red-500 shrink-0" />,
    info: <Info size={18} className="text-blue-500 shrink-0" />,
  };

  return (
    <div className={`fixed top-5 right-5 z-50 flex items-start gap-3 px-4 py-3 rounded-xl border shadow-xl max-w-sm animate-in ${styles[alert.type]}`}
      style={{ fontFamily: "Inter, sans-serif", animation: "slideIn 0.3s ease" }}>
      {icons[alert.type]}
      <span className="text-sm font-medium flex-1">{alert.message}</span>
      <button onClick={onClose} className="opacity-60 hover:opacity-100 transition-opacity ml-1">
        <X size={16} />
      </button>
    </div>
  );
}

// ─── Modal Component ──────────────────────────────────────────────────────────
function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(15,23,42,0.5)", backdropFilter: "blur(4px)" }}>
      <div className="bg-card rounded-2xl shadow-2xl w-full max-w-md" style={{ fontFamily: "Inter, sans-serif" }}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h3 className="text-base font-semibold text-foreground">{title}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-muted transition-colors">
            <X size={18} className="text-muted-foreground" />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

// ─── Input Component ──────────────────────────────────────────────────────────
function InputField({ label, type = "text", value, onChange, placeholder, readOnly, required }: {
  label: string; type?: string; value: string; onChange?: (v: string) => void;
  placeholder?: string; readOnly?: boolean; required?: boolean;
}) {
  const [showPw, setShowPw] = useState(false);
  const isPw = type === "password";
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-foreground">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      <div className="relative">
        <input
          type={isPw ? (showPw ? "text" : "password") : type}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          readOnly={readOnly}
          className={`w-full px-3.5 py-2.5 rounded-xl border text-sm transition-all outline-none
            ${readOnly ? "bg-muted text-muted-foreground cursor-default" : "bg-input-background focus:border-primary focus:ring-2 focus:ring-primary/20"}
            border-border text-foreground`}
          style={{ fontFamily: readOnly ? "JetBrains Mono, monospace" : "Inter, sans-serif" }}
        />
        {isPw && (
          <button type="button" onClick={() => setShowPw(!showPw)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
            {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Select Component ─────────────────────────────────────────────────────────
function SelectField({ label, value, onChange, options, required }: {
  label: string; value: string; onChange: (v: string) => void;
  options: string[]; required?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-foreground">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      <div className="relative">
        <select value={value} onChange={(e) => onChange(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-input-background text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 appearance-none transition-all"
          style={{ fontFamily: "Inter, sans-serif" }}>
          <option value="">Seleccionar...</option>
          {options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
        <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
      </div>
    </div>
  );
}

// ─── Button Component ─────────────────────────────────────────────────────────
function Btn({ children, onClick, variant = "primary", size = "md", disabled, type = "button", icon }: {
  children: React.ReactNode; onClick?: () => void; variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md" | "lg"; disabled?: boolean; type?: "button" | "submit"; icon?: React.ReactNode;
}) {
  const base = "inline-flex items-center gap-2 font-medium rounded-xl transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";
  const variants = {
    primary: "bg-primary text-primary-foreground hover:bg-blue-700 shadow-sm hover:shadow-md",
    secondary: "bg-secondary text-secondary-foreground hover:bg-slate-200 border border-border",
    danger: "bg-red-500 text-white hover:bg-red-600 shadow-sm",
    ghost: "text-muted-foreground hover:text-foreground hover:bg-muted",
  };
  const sizes = { sm: "px-3 py-1.5 text-xs", md: "px-4 py-2 text-sm", lg: "px-5 py-2.5 text-sm" };
  return (
    <button type={type} onClick={onClick} disabled={disabled}
      className={`${base} ${variants[variant]} ${sizes[size]}`}
      style={{ fontFamily: "Inter, sans-serif" }}>
      {icon}{children}
    </button>
  );
}

// ─── Badge Component ──────────────────────────────────────────────────────────
function Badge({ children, color }: { children: React.ReactNode; color: "green" | "red" | "blue" | "amber" | "gray" }) {
  const colors = {
    green: "bg-emerald-100 text-emerald-700",
    red: "bg-red-100 text-red-700",
    blue: "bg-blue-100 text-blue-700",
    amber: "bg-amber-100 text-amber-700",
    gray: "bg-slate-100 text-slate-600",
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${colors[color]}`}
      style={{ fontFamily: "Inter, sans-serif" }}>
      {children}
    </span>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────
const navItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "vehicles", label: "Vehículos", icon: Car },
  { id: "entry", label: "Registro Entrada", icon: LogIn },
  { id: "exit", label: "Registro Salida", icon: LogOut },
  { id: "spaces", label: "Espacios", icon: ParkingSquare },
  { id: "payments", label: "Pagos", icon: CreditCard },
  { id: "profile", label: "Mi Perfil", icon: UserCircle },
];

function Sidebar({ current, onNavigate, collapsed, onToggle, profile }: {
  current: Screen; onNavigate: (s: Screen) => void; collapsed: boolean; onToggle: () => void; profile: AdminProfile | null;
}) {
  const profileName = profile?.name ?? "Carlos Administrador";
  const profileEmail = profile?.email ?? "admin@parkease.co";
  const initials = getInitials(profileName);

  return (
    <aside className="flex flex-col h-full transition-all duration-300"
      style={{ width: collapsed ? 72 : 240, backgroundColor: "var(--sidebar)", fontFamily: "Inter, sans-serif" }}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b" style={{ borderColor: "var(--sidebar-border)" }}>
        <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-primary shrink-0">
          <ParkingSquare size={20} className="text-white" />
        </div>
        {!collapsed && (
          <div>
            <div className="text-sm font-bold text-white tracking-tight">ParkEase</div>
            <div className="text-xs" style={{ color: "var(--sidebar-foreground)", opacity: 0.5 }}>Sistema de Parqueadero</div>
          </div>
        )}
        <button onClick={onToggle} className="ml-auto p-1 rounded-lg hover:bg-white/10 transition-colors" style={{ color: "var(--sidebar-foreground)" }}>
          <Menu size={16} />
        </button>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 py-3 px-2 flex flex-col gap-0.5 overflow-y-auto">
        {navItems.map(({ id, label, icon: Icon }) => {
          const active = current === id;
          return (
            <button key={id} onClick={() => onNavigate(id as Screen)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-left w-full transition-all group"
              style={{
                backgroundColor: active ? "var(--primary)" : "transparent",
                color: active ? "white" : "var(--sidebar-foreground)",
              }}
              onMouseEnter={(e) => { if (!active) (e.currentTarget as HTMLElement).style.backgroundColor = "var(--sidebar-accent)"; }}
              onMouseLeave={(e) => { if (!active) (e.currentTarget as HTMLElement).style.backgroundColor = "transparent"; }}>
              <Icon size={18} className="shrink-0" />
              {!collapsed && <span className="text-sm font-medium">{label}</span>}
              {!collapsed && active && <ChevronRight size={14} className="ml-auto opacity-70" />}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t" style={{ borderColor: "var(--sidebar-border)" }}>
        {!collapsed ? (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
              <span className="text-white text-xs font-bold">{initials}</span>
            </div>
            <div className="overflow-hidden">
              <div className="text-xs font-medium text-white truncate">{profileName}</div>
              <div className="text-xs truncate" style={{ color: "var(--sidebar-foreground)", opacity: 0.5 }}>{profileEmail}</div>
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
              <span className="text-white text-xs font-bold">{initials}</span>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

// ─── Topbar ───────────────────────────────────────────────────────────────────
function Topbar({ title, subtitle, onNavigate, profile }: {
  title: string; subtitle?: string; onNavigate: (s: Screen) => void; profile: AdminProfile | null;
}) {
  const [search, setSearch] = useState("");
  const [notifs, setNotifs] = useState(3);
  const profileName = profile?.name ?? "Carlos Administrador";
  return (
    <header className="flex items-center gap-4 px-6 py-4 bg-card border-b border-border shrink-0" style={{ fontFamily: "Inter, sans-serif" }}>
      <div className="flex-1">
        <h1 className="text-lg font-semibold text-foreground leading-tight">{title}</h1>
        {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
      </div>
      <div className="relative hidden md:flex items-center">
        <Search size={15} className="absolute left-3 text-muted-foreground" />
        <input value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar placa..."
          className="pl-9 pr-3 py-2 rounded-xl bg-muted border border-transparent focus:border-primary focus:ring-2 focus:ring-primary/20 text-sm outline-none w-52 transition-all"
          style={{ fontFamily: "Inter, sans-serif" }} />
      </div>
      <button className="relative p-2 rounded-xl hover:bg-muted transition-colors" onClick={() => setNotifs(0)}>
        <Bell size={20} className="text-muted-foreground" />
        {notifs > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
            {notifs}
          </span>
        )}
      </button>
      <button onClick={() => onNavigate("profile")} className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-muted transition-colors">
        <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center">
          <span className="text-white text-xs font-bold">{getInitials(profileName)}</span>
        </div>
        <span className="text-sm font-medium text-foreground hidden md:block">{getShortName(profileName)}</span>
      </button>
    </header>
  );
}

// ─── StatCard ─────────────────────────────────────────────────────────────────
function StatCard({ label, value, icon, color, trend }: { label: string; value: string | number; icon: React.ReactNode; color: string; trend?: string }) {
  return (
    <div className="bg-card rounded-2xl p-5 border border-border shadow-sm hover:shadow-md transition-shadow" style={{ fontFamily: "Inter, sans-serif" }}>
      <div className="flex items-start justify-between mb-3">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
          {icon}
        </div>
        {trend && (
          <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full flex items-center gap-1">
            <TrendingUp size={11} /> {trend}
          </span>
        )}
      </div>
      <div className="text-2xl font-bold text-foreground" style={{ fontFamily: "JetBrains Mono, monospace" }}>{value}</div>
      <div className="text-xs font-medium text-muted-foreground mt-1">{label}</div>
    </div>
  );
}

// ─── Login Screen ─────────────────────────────────────────────────────────────
function LoginScreen({ onLogin }: { onLogin: (credentials: { email: string; password: string }) => Promise<void> }) {
  const [email, setEmail] = useState("admin@parkease.co");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const parsed = loginFormSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(getFirstZodError(parsed.error));
      return;
    }

    setLoading(true);
    try {
      await onLogin(parsed.data);
    } catch (error) {
      setError(getErrorMessage(error, "No se pudo iniciar sesión."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ fontFamily: "Inter, sans-serif", backgroundColor: "var(--background)" }}>
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-12 text-white relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #0F172A 0%, #1E3A5F 50%, #1D4ED8 100%)" }}>
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-64 h-64 rounded-full bg-blue-400 filter blur-3xl" />
          <div className="absolute bottom-20 right-10 w-80 h-80 rounded-full bg-indigo-500 filter blur-3xl" />
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/30 flex items-center justify-center border border-blue-400/30">
              <ParkingSquare size={22} className="text-blue-300" />
            </div>
            <span className="text-xl font-bold tracking-tight">ParkEase</span>
          </div>
          <p className="text-blue-200 text-sm">Sistema Inteligente de Gestión de Parqueaderos</p>
        </div>
        <div className="relative z-10">
          <div className="grid grid-cols-2 gap-4 mb-8">
            {[
              { label: "Espacios totales", value: "24" },
              { label: "Vehículos hoy", value: "47" },
              { label: "Ingresos hoy", value: "$94.6K" },
              { label: "Disponibles", value: "19" },
            ].map(({ label, value }) => (
              <div key={label} className="bg-white/10 rounded-2xl p-4 border border-white/10 backdrop-blur-sm">
                <div className="text-xl font-bold" style={{ fontFamily: "JetBrains Mono, monospace" }}>{value}</div>
                <div className="text-xs text-blue-200 mt-1">{label}</div>
              </div>
            ))}
          </div>
          <p className="text-sm text-blue-300/70 leading-relaxed">
            "Gestiona tu parqueadero con eficiencia, control total en tiempo real desde un solo lugar."
          </p>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <ParkingSquare size={20} className="text-white" />
            </div>
            <span className="text-xl font-bold text-foreground">ParkEase</span>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-foreground">Iniciar Sesión</h2>
            <p className="text-sm text-muted-foreground mt-1.5">Ingresa tus credenciales de administrador</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <InputField label="Correo Electrónico" type="email" value={email} onChange={setEmail}
              placeholder="admin@parkease.co" required />
            <InputField label="Contraseña" type="password" value={password} onChange={setPassword}
              placeholder="••••••••" required />

            {error && (
              <div className="flex items-start gap-2.5 px-3.5 py-3 rounded-xl bg-red-50 border border-red-200">
                <AlertCircle size={16} className="text-red-500 shrink-0 mt-0.5" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-blue-700 transition-all shadow-md hover:shadow-lg disabled:opacity-70 mt-2 flex items-center justify-center gap-2">
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Verificando...
                </>
              ) : "Iniciar Sesión"}
            </button>
          </form>

          <p className="text-xs text-muted-foreground text-center mt-6">
            Solo para administradores del parqueadero
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
function Dashboard({ vehicles, dashboard, onNavigate }: {
  vehicles: Vehicle[]; dashboard: DashboardData | null; onNavigate: (s: Screen) => void;
}) {
  const active = vehicles.filter((v) => v.status === "Activo");
  const total = dashboard?.summary.totalSpaces ?? 24;
  const occupied = dashboard?.summary.occupiedSpaces ?? active.length;
  const available = dashboard?.summary.availableSpaces ?? total - occupied;
  const todayIncome = dashboard?.summary.todayIncome ?? 31300;
  const weeklyIncome = dashboard?.weeklyIncome?.length ? dashboard.weeklyIncome : weeklyData;
  const weeklyTotal = weeklyIncome.reduce((acc, item) => acc + item.ingresos, 0);

  const recentActivity = dashboard?.recentActivity?.length ? dashboard.recentActivity.map((activity) => ({
    time: activity.time,
    action: activity.action,
    plate: activity.plate,
    space: activity.space ?? "—",
    color: activity.action === "Entrada" ? "text-emerald-500" : activity.action === "Pago" ? "text-blue-500" : "text-red-500",
  })) : [
    { time: "11:32", action: "Salida", plate: "JKL-345", space: "A-02", color: "text-red-500" },
    { time: "11:15", action: "Entrada", plate: "MNO-678", space: "B-01", color: "text-emerald-500" },
    { time: "10:00", action: "Entrada", plate: "GHI-012", space: "C-02", color: "text-emerald-500" },
    { time: "09:30", action: "Entrada", plate: "XYZ-456", space: "B-03", color: "text-emerald-500" },
    { time: "08:15", action: "Entrada", plate: "ABC-123", space: "A-01", color: "text-emerald-500" },
  ];

  return (
    <div className="p-6 flex flex-col gap-6 overflow-y-auto h-full" style={{ fontFamily: "Inter, sans-serif" }}>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">Panel de Control</h2>
          <p className="text-sm text-muted-foreground mt-0.5 capitalize">{getCurrentDate()}</p>
        </div>
        <div className="flex gap-2">
          <Btn variant="secondary" size="sm" onClick={() => onNavigate("entry")} icon={<LogIn size={14} />}>Registrar Entrada</Btn>
          <Btn size="sm" onClick={() => onNavigate("exit")} icon={<LogOut size={14} />}>Registrar Salida</Btn>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Vehículos Dentro" value={occupied} icon={<Car size={20} className="text-blue-600" />} color="bg-blue-50" trend={`+${dashboard?.summary.todayEntries ?? 2} hoy`} />
        <StatCard label="Espacios Disponibles" value={available} icon={<ParkingSquare size={20} className="text-emerald-600" />} color="bg-emerald-50" />
        <StatCard label="Espacios Ocupados" value={occupied} icon={<ParkingSquare size={20} className="text-red-500" />} color="bg-red-50" />
        <StatCard label="Ingresos del Día" value={formatCurrency(todayIncome)} icon={<DollarSign size={20} className="text-violet-600" />} color="bg-violet-50" trend="+18%" />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Chart */}
        <div className="lg:col-span-2 bg-card rounded-2xl p-5 border border-border shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-sm font-semibold text-foreground">Ingresos Semanales</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Semana actual</p>
            </div>
            <span className="text-xs bg-accent text-accent-foreground px-2.5 py-1 rounded-full font-medium">{formatCurrency(weeklyTotal)} total</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weeklyIncome} barSize={32}>
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#64748B", fontFamily: "Inter" }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip formatter={(v: number) => [`$${v.toLocaleString()}`, "Ingresos"]}
                contentStyle={{ fontSize: 12, borderRadius: 10, border: "1px solid #E2E8F0", fontFamily: "Inter" }} />
              <Bar dataKey="ingresos" radius={[6, 6, 0, 0]}>
                {weeklyIncome.map((_, i) => (
                  <Cell key={i} fill={i === weeklyIncome.length - 1 ? "#2563EB" : "#BFDBFE"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Occupancy ring */}
        <div className="bg-card rounded-2xl p-5 border border-border shadow-sm flex flex-col">
          <h3 className="text-sm font-semibold text-foreground mb-4">Ocupación Actual</h3>
          <div className="flex-1 flex flex-col items-center justify-center gap-3">
            <div className="relative w-32 h-32">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                <circle cx="50" cy="50" r="40" fill="none" stroke="#E2E8F0" strokeWidth="10" />
                <circle cx="50" cy="50" r="40" fill="none" stroke="#2563EB" strokeWidth="10"
                  strokeDasharray={`${(occupied / total) * 251.2} 251.2`}
                  strokeLinecap="round" className="transition-all duration-500" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-foreground" style={{ fontFamily: "JetBrains Mono, monospace" }}>
                  {Math.round((occupied / total) * 100)}%
                </span>
                <span className="text-[10px] text-muted-foreground">ocupado</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 w-full">
              <div className="bg-emerald-50 rounded-xl px-3 py-2 text-center">
                <div className="text-lg font-bold text-emerald-600" style={{ fontFamily: "JetBrains Mono, monospace" }}>{available}</div>
                <div className="text-[10px] text-emerald-600 font-medium">Libres</div>
              </div>
              <div className="bg-red-50 rounded-xl px-3 py-2 text-center">
                <div className="text-lg font-bold text-red-500" style={{ fontFamily: "JetBrains Mono, monospace" }}>{occupied}</div>
                <div className="text-[10px] text-red-500 font-medium">Ocupados</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent activity */}
      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h3 className="text-sm font-semibold text-foreground">Actividad Reciente</h3>
          <button onClick={() => onNavigate("vehicles")} className="text-xs text-primary hover:text-blue-700 font-medium flex items-center gap-1">
            Ver todo <ChevronRight size={13} />
          </button>
        </div>
        <div className="divide-y divide-border">
          {recentActivity.map((a, i) => (
            <div key={i} className="flex items-center gap-4 px-5 py-3.5 hover:bg-muted/50 transition-colors">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${a.color === "text-emerald-500" ? "bg-emerald-50" : "bg-red-50"}`}>
                {a.action === "Entrada" ? <LogIn size={14} className={a.color} /> : <LogOut size={14} className={a.color} />}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-foreground" style={{ fontFamily: "JetBrains Mono, monospace" }}>{a.plate}</span>
                  <span className={`text-xs font-medium ${a.color}`}>{a.action}</span>
                </div>
                <div className="text-xs text-muted-foreground">Espacio {a.space}</div>
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock size={12} /> {a.time}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Vehicles Screen ──────────────────────────────────────────────────────────
function VehiclesScreen({ vehicles, onDataChange, onAlert }: {
  vehicles: Vehicle[]; onDataChange: () => Promise<void>;
  onAlert: (a: AlertMessage) => void;
}) {
  const [search, setSearch] = useState("");
  const [editVehicle, setEditVehicle] = useState<Vehicle | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [editType, setEditType] = useState<VehicleType>("Automóvil");

  const filtered = vehicles.filter((v) =>
    v.plate.toLowerCase().includes(search.toLowerCase()) ||
    v.type.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async (id: number) => {
    try {
      await api.deleteVehicle(id);
      await onDataChange();
      setDeleteId(null);
      onAlert({ type: "success", message: "Vehículo eliminado correctamente." });
    } catch (error) {
      onAlert({ type: "error", message: getErrorMessage(error, "No se pudo eliminar el vehículo.") });
    }
  };

  const handleSaveEdit = async () => {
    if (!editVehicle) return;
    try {
      await api.updateVehicle(editVehicle.id, { type: editType });
      await onDataChange();
      setEditVehicle(null);
      onAlert({ type: "success", message: "Vehículo actualizado correctamente." });
    } catch (error) {
      onAlert({ type: "error", message: getErrorMessage(error, "No se pudo actualizar el vehículo.") });
    }
  };

  const typeColors: Record<string, "blue" | "amber" | "gray" | "green"> = {
    "Automóvil": "blue", "Motocicleta": "amber", "Camioneta": "gray", "Bus": "green",
  };

  return (
    <div className="p-6 flex flex-col gap-5 overflow-y-auto h-full" style={{ fontFamily: "Inter, sans-serif" }}>
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex-1">
          <h2 className="text-xl font-bold text-foreground">Gestión de Vehículos</h2>
          <p className="text-sm text-muted-foreground mt-0.5">{filtered.length} vehículos registrados</p>
        </div>
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por placa o tipo..."
            className="pl-9 pr-3 py-2 rounded-xl bg-card border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 w-60 transition-all"
            style={{ fontFamily: "Inter, sans-serif" }} />
        </div>
      </div>

      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/60 border-b border-border">
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Placa</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Tipo</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Espacio</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Hora Entrada</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Estado</th>
                <th className="text-right px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="text-center py-12 text-muted-foreground text-sm">No se encontraron vehículos.</td></tr>
              )}
              {filtered.map((v) => (
                <tr key={v.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-5 py-3.5">
                    <span className="font-bold text-foreground tracking-widest" style={{ fontFamily: "JetBrains Mono, monospace" }}>{v.plate}</span>
                  </td>
                  <td className="px-5 py-3.5"><Badge color={typeColors[v.type] || "gray"}>{v.type}</Badge></td>
                  <td className="px-5 py-3.5">
                    <span className="text-sm font-medium" style={{ fontFamily: "JetBrains Mono, monospace" }}>{v.spaceId}</span>
                  </td>
                  <td className="px-5 py-3.5 text-muted-foreground" style={{ fontFamily: "JetBrains Mono, monospace" }}>{v.entryTime}</td>
                  <td className="px-5 py-3.5">
                    <Badge color={v.status === "Activo" ? "green" : "gray"}>{v.status}</Badge>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <button onClick={() => { setEditVehicle(v); setEditType(v.type); }}
                        className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors" title="Editar">
                        <Edit2 size={15} />
                      </button>
                      <button onClick={() => setDeleteId(v.id)}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors" title="Eliminar">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editVehicle && (
        <Modal title="Editar Vehículo" onClose={() => setEditVehicle(null)}>
          <div className="flex flex-col gap-4">
            <InputField label="Placa" value={editVehicle.plate} readOnly />
            <SelectField label="Tipo de Vehículo" value={editType}
              onChange={(v) => setEditType(v as VehicleType)}
              options={["Automóvil", "Motocicleta", "Camioneta", "Bus"]} required />
            <div className="flex gap-2 pt-1">
              <Btn variant="secondary" onClick={() => setEditVehicle(null)}>Cancelar</Btn>
              <Btn onClick={handleSaveEdit} icon={<Check size={14} />}>Guardar Cambios</Btn>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Confirm */}
      {deleteId !== null && (
        <Modal title="Confirmar Eliminación" onClose={() => setDeleteId(null)}>
          <div className="flex flex-col gap-5">
            <div className="flex items-start gap-3 p-4 bg-red-50 rounded-xl border border-red-100">
              <AlertCircle size={20} className="text-red-500 shrink-0 mt-0.5" />
              <p className="text-sm text-red-800">¿Estás seguro de que deseas eliminar este vehículo? Esta acción no se puede deshacer.</p>
            </div>
            <div className="flex gap-2">
              <Btn variant="secondary" onClick={() => setDeleteId(null)}>Cancelar</Btn>
              <Btn variant="danger" onClick={() => handleDelete(deleteId)} icon={<Trash2 size={14} />}>Sí, Eliminar</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── Entry Screen ─────────────────────────────────────────────────────────────
function EntryScreen({ vehicles, spaces, onDataChange, onAlert }: {
  vehicles: Vehicle[];
  spaces: ParkingSpace[];
  onDataChange: () => Promise<void>;
  onAlert: (a: AlertMessage) => void;
}) {
  const [plate, setPlate] = useState("");
  const [type, setType] = useState<VehicleType | "">("");
  const [spaceId, setSpaceId] = useState("");
  const [time] = useState(getCurrentTime());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);

  const freeSpaces = spaces.filter((s) => !s.occupied).map((s) => s.id);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = entryFormSchema.safeParse({ plate, type, spaceId });
    if (!parsed.success) {
      const fieldErrors = getFieldErrors(parsed.error);
      setErrors({ ...fieldErrors, space: fieldErrors.spaceId });
      return;
    }

    setErrors({});
    const existing = vehicles.find((v) => v.plate.toLowerCase() === plate.toLowerCase() && v.status === "Activo");
    if (existing) { onAlert({ type: "error", message: `El vehículo ${plate.toUpperCase()} ya está dentro del parqueadero.` }); return; }

    try {
      const vehicle = await api.registerEntry(parsed.data) as Vehicle;
      await onDataChange();
      setSuccess(true);
      onAlert({ type: "success", message: `Vehículo ${vehicle.plate} registrado en espacio ${vehicle.spaceId}.` });
      setTimeout(() => { setPlate(""); setType(""); setSpaceId(""); setSuccess(false); }, 2000);
    } catch (error) {
      onAlert({ type: "error", message: getErrorMessage(error, "No se pudo registrar la entrada.") });
    }
  };

  return (
    <div className="p-6 overflow-y-auto h-full" style={{ fontFamily: "Inter, sans-serif" }}>
      <div className="max-w-lg mx-auto">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-foreground">Registro de Entrada</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Registra la entrada de un nuevo vehículo al parqueadero</p>
        </div>

        <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
          {success ? (
            <div className="flex flex-col items-center justify-center py-10 gap-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center">
                <CheckCircle size={32} className="text-emerald-500" />
              </div>
              <div className="text-center">
                <h3 className="text-lg font-bold text-foreground">¡Entrada Registrada!</h3>
                <p className="text-sm text-muted-foreground mt-1">El vehículo fue registrado exitosamente.</p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <InputField label="Placa del Vehículo" value={plate} onChange={(v) => setPlate(v.toUpperCase())}
                  placeholder="ABC-123" required />
                {errors.plate && <p className="text-xs text-red-500 mt-1">{errors.plate}</p>}
              </div>
              <div>
                <SelectField label="Tipo de Vehículo" value={type} onChange={(v) => setType(v as VehicleType)}
                  options={["Automóvil", "Motocicleta", "Camioneta", "Bus"]} required />
                {errors.type && <p className="text-xs text-red-500 mt-1">{errors.type}</p>}
              </div>
              <div>
                <SelectField label="Espacio Asignado" value={spaceId} onChange={setSpaceId}
                  options={freeSpaces} required />
                {errors.space && <p className="text-xs text-red-500 mt-1">{errors.space}</p>}
                <p className="text-xs text-muted-foreground mt-1">{freeSpaces.length} espacios disponibles</p>
              </div>
              <div>
                <InputField label="Hora de Ingreso (automática)" value={time} readOnly />
              </div>
              <div className="bg-blue-50 rounded-xl p-4 border border-blue-100 mt-1">
                <p className="text-xs text-blue-700 font-medium flex items-center gap-2">
                  <Info size={14} className="shrink-0" />
                  La hora de ingreso se registra automáticamente al momento del registro.
                </p>
              </div>
              <Btn type="submit" size="lg" icon={<LogIn size={16} />}>Registrar Entrada</Btn>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Exit Screen ──────────────────────────────────────────────────────────────
function ExitScreen({ onDataChange, onAlert }: {
  onDataChange: () => Promise<void>;
  onAlert: (a: AlertMessage) => void;
}) {
  const [searchPlate, setSearchPlate] = useState("");
  const [found, setFound] = useState<Vehicle | null>(null);
  const [preview, setPreview] = useState<ExitPreview | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSearch = async () => {
    const parsed = plateSchema.safeParse(searchPlate);
    if (!parsed.success) {
      setFound(null);
      setPreview(null);
      setNotFound(true);
      return;
    }

    try {
      const exitPreview = await api.previewExit(parsed.data) as ExitPreview;
      setFound(exitPreview.vehicle);
      setPreview(exitPreview);
      setNotFound(false);
    } catch (_error) {
      setFound(null);
      setPreview(null);
      setNotFound(true);
    }
  };

  const exitTime = preview?.exitTime ?? getCurrentTime();
  const duration = preview?.duration ?? "—";
  const amount = preview?.amount ?? 0;

  const handleExit = async () => {
    if (!found) return;
    try {
      await api.registerExit({ plate: found.plate });
      await onDataChange();
      setSuccess(true);
      onAlert({ type: "success", message: `Salida de ${found.plate} registrada. Total: ${formatCurrency(amount)}` });
      setTimeout(() => { setFound(null); setPreview(null); setSearchPlate(""); setNotFound(false); setSuccess(false); }, 2500);
    } catch (error) {
      onAlert({ type: "error", message: getErrorMessage(error, "No se pudo registrar la salida.") });
    }
  };

  return (
    <div className="p-6 overflow-y-auto h-full" style={{ fontFamily: "Inter, sans-serif" }}>
      <div className="max-w-lg mx-auto">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-foreground">Registro de Salida</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Busca el vehículo por placa y registra su salida</p>
        </div>

        <div className="bg-card rounded-2xl border border-border shadow-sm p-6 flex flex-col gap-4">
          {success ? (
            <div className="flex flex-col items-center justify-center py-10 gap-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center">
                <CheckCircle size={32} className="text-emerald-500" />
              </div>
              <div className="text-center">
                <h3 className="text-lg font-bold text-foreground">¡Salida Registrada!</h3>
                <p className="text-sm text-muted-foreground mt-1">El cobro fue generado exitosamente.</p>
              </div>
            </div>
          ) : (
            <>
              <div className="flex gap-2">
                <div className="flex-1">
                  <InputField label="Buscar por Placa" value={searchPlate} onChange={(v) => setSearchPlate(v.toUpperCase())}
                    placeholder="ABC-123" required />
                </div>
                <div className="flex items-end">
                  <Btn onClick={handleSearch} icon={<Search size={14} />}>Buscar</Btn>
                </div>
              </div>

              {notFound && (
                <div className="flex items-start gap-2.5 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                  <AlertCircle size={16} className="text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-sm text-amber-800">No se encontró ningún vehículo activo con esa placa.</p>
                </div>
              )}

              {found && (
                <>
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <Car size={18} className="text-emerald-600" />
                      <span className="font-bold text-emerald-800 tracking-wider" style={{ fontFamily: "JetBrains Mono, monospace" }}>{found.plate}</span>
                      <Badge color="green">{found.type}</Badge>
                    </div>
                    <p className="text-xs text-emerald-700">Espacio: <strong>{found.spaceId}</strong></p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <InputField label="Hora de Ingreso" value={found.entryTime} readOnly />
                    <InputField label="Hora de Salida" value={exitTime} readOnly />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-50 rounded-xl p-4 border border-border">
                      <div className="flex items-center gap-2 mb-1">
                        <Clock size={14} className="text-muted-foreground" />
                        <span className="text-xs font-medium text-muted-foreground">Tiempo Estacionado</span>
                      </div>
                      <div className="text-xl font-bold text-foreground" style={{ fontFamily: "JetBrains Mono, monospace" }}>{duration}</div>
                    </div>
                    <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                      <div className="flex items-center gap-2 mb-1">
                        <DollarSign size={14} className="text-blue-600" />
                        <span className="text-xs font-medium text-blue-600">Valor a Pagar</span>
                      </div>
                      <div className="text-xl font-bold text-blue-700" style={{ fontFamily: "JetBrains Mono, monospace" }}>{formatCurrency(amount)}</div>
                    </div>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-3 border border-border">
                    <p className="text-xs text-muted-foreground">Tarifa: $2.000 por hora (fracción cobrada como hora completa)</p>
                  </div>

                  <Btn size="lg" onClick={handleExit} icon={<LogOut size={16} />}>Registrar Salida y Generar Cobro</Btn>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Spaces Screen ────────────────────────────────────────────────────────────
function SpacesScreen({ spaces }: { spaces: ParkingSpace[] }) {
  const occupied = spaces.filter((s) => s.occupied).length;
  const free = spaces.length - occupied;

  return (
    <div className="p-6 overflow-y-auto h-full" style={{ fontFamily: "Inter, sans-serif" }}>
      <div className="mb-5">
        <h2 className="text-xl font-bold text-foreground">Gestión de Espacios</h2>
        <p className="text-sm text-muted-foreground mt-0.5">Visualiza el estado de todos los espacios del parqueadero</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-card rounded-2xl p-4 border border-border shadow-sm text-center">
          <div className="text-2xl font-bold text-foreground" style={{ fontFamily: "JetBrains Mono, monospace" }}>{spaces.length}</div>
          <div className="text-xs text-muted-foreground mt-1 font-medium">Total</div>
        </div>
        <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-200 text-center">
          <div className="text-2xl font-bold text-emerald-600" style={{ fontFamily: "JetBrains Mono, monospace" }}>{free}</div>
          <div className="text-xs text-emerald-600 mt-1 font-medium">Disponibles</div>
        </div>
        <div className="bg-red-50 rounded-2xl p-4 border border-red-200 text-center">
          <div className="text-2xl font-bold text-red-500" style={{ fontFamily: "JetBrains Mono, monospace" }}>{occupied}</div>
          <div className="text-xs text-red-500 mt-1 font-medium">Ocupados</div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-5 mb-5">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <div className="w-4 h-4 rounded bg-emerald-400" />
          <span>Disponible</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <div className="w-4 h-4 rounded bg-red-400" />
          <span>Ocupado</span>
        </div>
      </div>

      {/* Spaces by zone */}
      {["A", "B", "C"].map((zone) => (
        <div key={zone} className="mb-6">
          <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-primary text-white text-xs flex items-center justify-center font-bold">{zone}</span>
            Zona {zone}
          </h3>
          <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-2.5">
            {spaces.filter((s) => s.zone === zone).map((s) => (
              <div key={s.id}
                className={`rounded-xl border-2 p-3 flex flex-col items-center gap-1 transition-all cursor-default
                  ${s.occupied
                    ? "bg-red-50 border-red-300 shadow-sm shadow-red-100"
                    : "bg-emerald-50 border-emerald-300 shadow-sm shadow-emerald-100 hover:shadow-md"
                  }`}>
                <ParkingSquare size={18} className={s.occupied ? "text-red-400" : "text-emerald-500"} />
                <span className="text-xs font-bold" style={{ fontFamily: "JetBrains Mono, monospace", color: s.occupied ? "#DC2626" : "#16A34A" }}>
                  {s.id}
                </span>
                {s.vehiclePlate && (
                  <span className="text-[9px] font-medium text-red-500 leading-none" style={{ fontFamily: "JetBrains Mono, monospace" }}>
                    {s.vehiclePlate}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Payments Screen ──────────────────────────────────────────────────────────
function PaymentsScreen({ payments, onDataChange, onAlert }: {
  payments: Payment[]; onDataChange: () => Promise<void>; onAlert: (a: AlertMessage) => void;
}) {
  const totalToday = payments.filter((p) => p.date === new Date().toISOString().split("T")[0] && p.status === "Pagado")
    .reduce((acc, p) => acc + p.amount, 0);

  const handlePay = async (id: number) => {
    try {
      await api.markPaymentAsPaid(id);
      await onDataChange();
      onAlert({ type: "success", message: "Pago registrado exitosamente." });
    } catch (error) {
      onAlert({ type: "error", message: getErrorMessage(error, "No se pudo registrar el pago.") });
    }
  };

  return (
    <div className="p-6 overflow-y-auto h-full" style={{ fontFamily: "Inter, sans-serif" }}>
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-5">
        <div className="flex-1">
          <h2 className="text-xl font-bold text-foreground">Gestión de Pagos</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Historial y registro de pagos</p>
        </div>
        <div className="bg-card rounded-xl px-5 py-3 border border-border shadow-sm text-right">
          <div className="text-xs text-muted-foreground">Ingresos de hoy</div>
          <div className="text-lg font-bold text-foreground" style={{ fontFamily: "JetBrains Mono, monospace" }}>{formatCurrency(totalToday)}</div>
        </div>
      </div>

      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/60 border-b border-border">
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Placa</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Entrada</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Salida</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Duración</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Valor</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Fecha</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Estado</th>
                <th className="text-right px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {payments.length === 0 && (
                <tr><td colSpan={8} className="text-center py-12 text-muted-foreground text-sm">No hay pagos registrados.</td></tr>
              )}
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-5 py-3.5">
                    <span className="font-bold tracking-widest" style={{ fontFamily: "JetBrains Mono, monospace" }}>{p.plate}</span>
                  </td>
                  <td className="px-5 py-3.5 text-muted-foreground" style={{ fontFamily: "JetBrains Mono, monospace" }}>{p.entryTime}</td>
                  <td className="px-5 py-3.5 text-muted-foreground" style={{ fontFamily: "JetBrains Mono, monospace" }}>{p.exitTime}</td>
                  <td className="px-5 py-3.5 font-medium" style={{ fontFamily: "JetBrains Mono, monospace" }}>{p.duration}</td>
                  <td className="px-5 py-3.5">
                    <span className="font-semibold text-foreground" style={{ fontFamily: "JetBrains Mono, monospace" }}>{formatCurrency(p.amount)}</span>
                  </td>
                  <td className="px-5 py-3.5 text-muted-foreground text-xs">{p.date}</td>
                  <td className="px-5 py-3.5">
                    <Badge color={p.status === "Pagado" ? "green" : "amber"}>{p.status}</Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {p.status === "Pendiente" ? (
                      <Btn size="sm" onClick={() => handlePay(p.id)} icon={<Check size={13} />}>Registrar Pago</Btn>
                    ) : (
                      <span className="text-xs text-muted-foreground flex items-center justify-end gap-1">
                        <CheckCircle size={12} className="text-emerald-500" /> Completado
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Profile Screen ───────────────────────────────────────────────────────────
function ProfileScreen({ profile, onLogout, onProfileChange, onAlert }: {
  profile: AdminProfile | null;
  onLogout: () => void;
  onProfileChange: (profile: AdminProfile) => void;
  onAlert: (a: AlertMessage) => void;
}) {
  const [name, setName] = useState(profile?.name ?? "Carlos Administrador");
  const [email, setEmail] = useState(profile?.email ?? "admin@parkease.co");
  const [phone, setPhone] = useState(profile?.phone ?? "+57 300 123 4567");
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [logoutModal, setLogoutModal] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setName(profile.name);
    setEmail(profile.email);
    setPhone(profile.phone);
  }, [profile]);

  const handleSaveProfile = async () => {
    const parsed = profileFormSchema.safeParse({ name, email, phone });
    if (!parsed.success) {
      onAlert({ type: "error", message: getFirstZodError(parsed.error) });
      return;
    }

    try {
      const updatedProfile = await api.updateProfile(parsed.data) as AdminProfile;
      onProfileChange(updatedProfile);
      onAlert({ type: "success", message: "Perfil actualizado correctamente." });
    } catch (error) {
      onAlert({ type: "error", message: getErrorMessage(error, "No se pudo actualizar el perfil.") });
    }
  };

  const handleChangePw = async () => {
    const parsed = passwordFormSchema.safeParse({
      currentPassword: currentPw,
      newPassword: newPw,
      confirmPassword: confirmPw,
    });

    if (!parsed.success) {
      onAlert({ type: "error", message: getFirstZodError(parsed.error) });
      return;
    }

    try {
      await api.changePassword(parsed.data);
      onAlert({ type: "success", message: "Contraseña actualizada correctamente." });
      setCurrentPw(""); setNewPw(""); setConfirmPw("");
    } catch (error) {
      onAlert({ type: "error", message: getErrorMessage(error, "No se pudo actualizar la contraseña.") });
    }
  };

  return (
    <div className="p-6 overflow-y-auto h-full" style={{ fontFamily: "Inter, sans-serif" }}>
      <div className="max-w-2xl mx-auto flex flex-col gap-5">
        <div className="mb-2">
          <h2 className="text-xl font-bold text-foreground">Mi Perfil</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Administra tu información personal y seguridad de la cuenta</p>
        </div>

        {/* Avatar */}
        <div className="bg-card rounded-2xl border border-border shadow-sm p-5 flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center shrink-0">
            <span className="text-white text-2xl font-bold">CA</span>
          </div>
          <div>
            <div className="text-base font-bold text-foreground">{name}</div>
            <div className="text-sm text-muted-foreground">{email}</div>
            <Badge color="blue">Administrador</Badge>
          </div>
        </div>

        {/* Personal info */}
        <div className="bg-card rounded-2xl border border-border shadow-sm p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Información Personal</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField label="Nombre completo" value={name} onChange={setName} />
            <InputField label="Correo electrónico" type="email" value={email} onChange={setEmail} />
            <InputField label="Teléfono" value={phone} onChange={setPhone} />
            <InputField label="Rol" value="Administrador" readOnly />
          </div>
          <div className="mt-4">
            <Btn onClick={handleSaveProfile} icon={<Check size={14} />}>Guardar Cambios</Btn>
          </div>
        </div>

        {/* Change password */}
        <div className="bg-card rounded-2xl border border-border shadow-sm p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Cambiar Contraseña</h3>
          <div className="flex flex-col gap-4">
            <InputField label="Contraseña Actual" type="password" value={currentPw} onChange={setCurrentPw} />
            <InputField label="Nueva Contraseña" type="password" value={newPw} onChange={setNewPw} />
            <InputField label="Confirmar Nueva Contraseña" type="password" value={confirmPw} onChange={setConfirmPw} />
            <div>
              <Btn onClick={handleChangePw} variant="secondary" icon={<Check size={14} />}>Actualizar Contraseña</Btn>
            </div>
          </div>
        </div>

        {/* Logout */}
        <div className="bg-red-50 rounded-2xl border border-red-100 p-5">
          <h3 className="text-sm font-semibold text-red-700 mb-2">Cerrar Sesión</h3>
          <p className="text-xs text-red-600 mb-4">Al cerrar sesión deberás volver a autenticarte para acceder al sistema.</p>
          <Btn variant="danger" onClick={() => setLogoutModal(true)} icon={<LogOut size={14} />}>Cerrar Sesión</Btn>
        </div>
      </div>

      {logoutModal && (
        <Modal title="Confirmar Cierre de Sesión" onClose={() => setLogoutModal(false)}>
          <div className="flex flex-col gap-5">
            <p className="text-sm text-muted-foreground">¿Estás seguro de que deseas cerrar sesión? Serás redirigido al inicio de sesión.</p>
            <div className="flex gap-2">
              <Btn variant="secondary" onClick={() => setLogoutModal(false)}>Cancelar</Btn>
              <Btn variant="danger" onClick={onLogout} icon={<LogOut size={14} />}>Sí, Cerrar Sesión</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState<Screen>(getStoredToken() ? "dashboard" : "login");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [vehicles, setVehicles] = useState<Vehicle[]>(initialVehicles);
  const [spaces, setSpaces] = useState<ParkingSpace[]>(buildSpaces());
  const [payments, setPayments] = useState<Payment[]>(initialPayments);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [sessionChecked, setSessionChecked] = useState(false);
  const [alert, setAlert] = useState<AlertMessage | null>(null);

  const showAlert = (a: AlertMessage) => setAlert(a);

  const refreshData = async () => {
    const [dashboardData, vehiclesData, spacesData, paymentsData] = await Promise.all([
      api.dashboard(),
      api.vehicles(),
      api.spaces(),
      api.payments(),
    ]);

    setDashboard(dashboardData as DashboardData);
    setVehicles(vehiclesData as Vehicle[]);
    setSpaces(spacesData as ParkingSpace[]);
    setPayments(paymentsData as Payment[]);
  };

  useEffect(() => {
    const restoreSession = async () => {
      if (!getStoredToken()) {
        setSessionChecked(true);
        return;
      }

      try {
        const user = await api.me() as AdminProfile;
        setProfile(user);
        await refreshData();
        setScreen("dashboard");
      } catch (_error) {
        clearSession();
        setProfile(null);
        setScreen("login");
      } finally {
        setSessionChecked(true);
      }
    };

    void restoreSession();
  }, []);

  const handleLogin = async (credentials: { email: string; password: string }) => {
    const session = await api.login(credentials) as { token: string; user: AdminProfile };
    setSession(session.token);
    setProfile(session.user);
    await refreshData();
    setScreen("dashboard");
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch (_error) {
      // La sesión se limpia localmente aunque el token ya haya expirado.
    }
    clearSession();
    setProfile(null);
    setScreen("login");
  };

  const screenTitles: Record<Screen, { title: string; subtitle?: string }> = {
    login: { title: "" },
    dashboard: { title: "Dashboard", subtitle: "Resumen general del parqueadero" },
    vehicles: { title: "Vehículos", subtitle: "Gestión de vehículos registrados" },
    entry: { title: "Registro de Entrada", subtitle: "Registra el ingreso de vehículos" },
    exit: { title: "Registro de Salida", subtitle: "Registra la salida y genera el cobro" },
    spaces: { title: "Espacios", subtitle: "Mapa de disponibilidad en tiempo real" },
    payments: { title: "Pagos", subtitle: "Historial y gestión de cobros" },
    profile: { title: "Mi Perfil", subtitle: "Configuración de cuenta" },
  };

  if (!sessionChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background" style={{ fontFamily: "Inter, sans-serif" }}>
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          Cargando ParkEase...
        </div>
      </div>
    );
  }

  if (screen === "login") {
    return (
      <>
        {alert && <Alert alert={alert} onClose={() => setAlert(null)} />}
        <LoginScreen onLogin={handleLogin} />
      </>
    );
  }

  const { title, subtitle } = screenTitles[screen];

  const commonProps = { vehicles, spaces, onAlert: showAlert, onDataChange: refreshData };

  return (
    <div className="flex h-screen overflow-hidden bg-background" style={{ fontFamily: "Inter, sans-serif" }}>
      {alert && <Alert alert={alert} onClose={() => setAlert(null)} />}

      <Sidebar current={screen} onNavigate={setScreen} collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} profile={profile} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar title={title} subtitle={subtitle} onNavigate={setScreen} profile={profile} />

        <main className="flex-1 overflow-hidden">
          {screen === "dashboard" && <Dashboard vehicles={vehicles} dashboard={dashboard} onNavigate={setScreen} />}
          {screen === "vehicles" && <VehiclesScreen {...commonProps} />}
          {screen === "entry" && <EntryScreen {...commonProps} />}
          {screen === "exit" && <ExitScreen onDataChange={refreshData} onAlert={showAlert} />}
          {screen === "spaces" && <SpacesScreen spaces={spaces} />}
          {screen === "payments" && <PaymentsScreen payments={payments} onDataChange={refreshData} onAlert={showAlert} />}
          {screen === "profile" && <ProfileScreen profile={profile} onLogout={handleLogout} onProfileChange={setProfile} onAlert={showAlert} />}
        </main>
      </div>
    </div>
  );
}
