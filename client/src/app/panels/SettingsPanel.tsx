import { RefreshCw } from "lucide-react";
import { useTranslation } from "react-i18next";
import { setLanguageSetting, type LanguageSetting, readLanguageSetting } from "../../i18n";
import type { Health } from "../types";

export function SettingsPanel({
  health,
  loading,
  connectionErr,
  autoStartRealtime,
  onAutoStartRealtimeChange,
  autoStartDaemon,
  onAutoStartDaemonChange,
  autoEnsureCronDefaults,
  onAutoEnsureCronDefaultsChange,
  onRefresh,
}: {
  health: Health | null;
  loading: boolean;
  connectionErr: string | null;
  autoStartRealtime: boolean;
  onAutoStartRealtimeChange: (v: boolean) => void;
  autoStartDaemon: boolean;
  onAutoStartDaemonChange: (v: boolean) => void;
  autoEnsureCronDefaults: boolean;
  onAutoEnsureCronDefaultsChange: (v: boolean) => void;
  onRefresh: (silent?: boolean) => void | Promise<void>;
}) {
  const { t } = useTranslation();
  return (
    <div className="card fade-in">
      <p className="hint card-intro">
        {t("settings.intro")}
      </p>

      <div className="settings-block">
        <p className="section-label">{t("settings.language")}</p>
        <label className="settings-check-row" htmlFor="language-select">
          <select
            id="language-select"
            value={readLanguageSetting()}
            onChange={(e) => setLanguageSetting(e.target.value as LanguageSetting)}
            style={{ padding: "6px 10px", borderRadius: 6, background: "var(--surface)", color: "inherit", border: "1px solid var(--muted)" }}
          >
            <option value="system">{t("settings.languageSystem")}</option>
            <option value="en">{t("settings.languageEnglish")}</option>
            <option value="zh-CN">{t("settings.languageChinese")}</option>
          </select>
        </label>
      </div>

      <div className="settings-block">
        <p className="section-label">{t("settings.connection")}</p>
        <p className="hint settings-connection-line">
          {connectionErr ? (
            <span className="text-danger">{t("settings.connectionErr")}</span>
          ) : loading && !health ? (
            t("common.loading")
          ) : health ? (
            <>
              OK · {t("settings.connection")} {health.clamav?.freshclamInstalled ? t("settings.defsReady") : t("settings.defsMissing")} · daemon{" "}
              {health.clamav?.daemonResponding ? t("settings.daemonOnline") : t("settings.daemonOffline")}
            </>
          ) : (
            "—"
          )}
        </p>
        <button type="button" className="btn btn-primary" disabled={!!connectionErr} onClick={() => void onRefresh()}>
          <RefreshCw size={14} aria-hidden /> {t("settings.refresh")}
        </button>
      </div>

      <div className="settings-block">
        <p className="section-label">{t("settings.realtimeMonitor")}</p>
        <label className="settings-check-row">
          <input
            type="checkbox"
            checked={autoStartRealtime}
            onChange={(e) => {
              const v = e.target.checked;
              onAutoStartRealtimeChange(v);
              try {
                localStorage.setItem("clamav-autort-realtime", v ? "1" : "0");
              } catch {
                /* ignore */
              }
            }}
          />
          <span>{t("settings.startRt")}</span>
        </label>
      </div>

      <div className="settings-block">
        <p className="section-label">{t("settings.daemon")}</p>
        <label className="settings-check-row">
          <input
            type="checkbox"
            checked={autoStartDaemon}
            onChange={(e) => {
              const v = e.target.checked;
              onAutoStartDaemonChange(v);
              try {
                localStorage.setItem("clamav-autostart-daemon", v ? "1" : "0");
              } catch {
                /* ignore */
              }
            }}
          />
          <span>{t("settings.startDaemon")}</span>
        </label>
        <p className="hint settings-check-note">{t("settings.daemonNote")}</p>
      </div>

      <div className="settings-block">
        <p className="section-label">{t("settings.cron")}</p>
        <label className="settings-check-row">
          <input
            type="checkbox"
            checked={autoEnsureCronDefaults}
            onChange={(e) => {
              const v = e.target.checked;
              onAutoEnsureCronDefaultsChange(v);
              try {
                localStorage.setItem("clamav-autostart-cron", v ? "1" : "0");
              } catch {
                /* ignore */
              }
            }}
          />
          <span>{t("settings.ensureCron")}</span>
        </label>
        <p className="hint settings-check-note">{t("settings.cronNote")}</p>
      </div>

      <p className="hint settings-footnote">
        {t("settings.footnote")}
      </p>
    </div>
  );
}
