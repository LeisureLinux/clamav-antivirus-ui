import { useTranslation } from "react-i18next";
import {
  Activity,
  CalendarClock,
  CircleHelp,
  Globe,
  LayoutDashboard,
  LockKeyhole,
  PackageOpen,
  ScanLine,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  type LucideIcon,
} from "lucide-react";

export const NAV_ITEMS = [
  { id: "home", label: "Status", group: "Protection", icon: LayoutDashboard },
  { id: "scan", label: "Scan", group: "Protection", icon: ScanLine },
  { id: "realtime", label: "Real-time", group: "Protection", icon: Activity },
  { id: "quarantine", label: "Quarantine", group: "Protection", icon: LockKeyhole },
  { id: "auto-install", label: "Setup", group: "Advanced", icon: PackageOpen },
  { id: "cron", label: "Schedules", group: "Advanced", icon: CalendarClock },
  { id: "config", label: "Engine config", group: "Advanced", icon: Settings2 },
  { id: "dns", label: "DNS", group: "Advanced", icon: Globe },
  { id: "settings", label: "Settings", group: "General", icon: SlidersHorizontal },
  { id: "instructions", label: "Help", group: "General", icon: CircleHelp },
] as const;

export type TabId = (typeof NAV_ITEMS)[number]["id"];

const NAV_GROUPS = ["Protection", "Advanced", "General"] as const;

function NavigationItem({
  id,
  label,
  icon: Icon,
  active,
  onSelect,
}: {
  id: TabId;
  label: string;
  icon: LucideIcon;
  active: boolean;
  onSelect: (id: TabId) => void;
}) {
  return (
    <button
      type="button"
      className={`nav-item ${active ? "active" : ""}`}
      onClick={() => onSelect(id)}
      aria-current={active ? "page" : undefined}
    >
      <Icon size={17} strokeWidth={1.8} aria-hidden />
      <span>{label}</span>
    </button>
  );
}

export function AppNavigation({
  activeTab,
  protectionReady,
  statusDetail,
  loading,
  onSelect,
}: {
  activeTab: TabId;
  protectionReady: boolean;
  statusDetail?: string | null;
  loading: boolean;
  onSelect: (id: TabId) => void;
}) {
  const { t } = useTranslation();
  return (
    <aside className="sidebar">
      <div className="brand-row">
        <div className="brand-icon" aria-hidden>
          <ShieldCheck size={22} strokeWidth={1.9} />
        </div>
        <div>
          <div className="brand-name">
            {t("app.name")}
            <span className="brand-version" title={t("app.version", { version: __APP_VERSION__ })}>
              v{__APP_VERSION__}
            </span>
          </div>
          <div className="brand-caption">{t("app.localAntivirus")}</div>
        </div>
      </div>
      <nav className="sidebar-nav" aria-label={t("app.mainSections")}>
        {NAV_GROUPS.map((group) => (
          <div className="nav-group" key={group}>
            <div className="nav-group-label">{t(`nav.group.${group}`)}</div>
            {NAV_ITEMS.filter((item) => item.group === group).map((item) => (
              <NavigationItem
                key={item.id}
                id={item.id}
                label={t(`nav.${item.id}.label`)}
                icon={item.icon}
                active={activeTab === item.id}
                onSelect={onSelect}
              />
            ))}
          </div>
        ))}
      </nav>
      <button
        type="button"
        className="sidebar-status"
        title={t("app.openStatusPage")}
        onClick={() => onSelect("home")}
      >
        <span className={`sidebar-status-dot ${loading ? "" : protectionReady ? "ok" : "attention"}`} aria-hidden />
        <div>
          <strong>{loading ? t("app.checkingStatus") : protectionReady ? t("app.protected") : t("app.needsAttention")}</strong>
          <span>
            {loading
              ? t("app.lookingAtDevice")
              : protectionReady
                ? t("app.allProtectionActive")
                : statusDetail || t("app.openStatus")}
          </span>
        </div>
      </button>
    </aside>
  );
}
