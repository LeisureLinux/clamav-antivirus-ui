import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import i18n from "../../i18n";
import { CalendarClock, Plus, RefreshCw } from "lucide-react";
import { api } from "../api";
import { EmptyState } from "../components";
import type { CronJob, Health } from "../types";

function shQuote(p: string) {
  return JSON.stringify(p);
}

function buildPresets(scanRoot: string) {
  const t = i18n.t;
  const root = scanRoot || "";
  const base = root ? root.replace(/[/\\]+$/, "") : "";
  const freshLog = base ? `${base}/freshclam-cron.log` : "/path/to/your/scan/folder/freshclam-cron.log";
  const scanLog = base ? `${base}/scheduled-scan.log` : "/path/to/your/scan/folder/scheduled-scan.log";
  return [
    {
      title: t("cron.nightly"),
      desc: t("cron.nightlyDesc"),
      schedule: "15 2 * * *",
      command: `freshclam --foreground --stdout >> ${shQuote(freshLog)} 2>&1`,
      comment: "ClamAV Control: nightly definitions",
    },
    {
      title: t("cron.weekly"),
      desc: t("cron.weeklyDesc"),
      schedule: "30 3 * * 0",
      command: `clamdscan --fdpass -v ${shQuote(root || "/path/to/your/scan/folder")} >> ${shQuote(scanLog)} 2>&1 || true`,
      comment: "ClamAV Control: weekly scan",
    },
  ];
}

export function CronPanel() {
  const { t } = useTranslation();
  const [jobs, setJobs] = useState<CronJob[]>([]);
  const [raw, setRaw] = useState("");
  const [schedule, setSchedule] = useState("0 3 * * *");
  const [command, setCommand] = useState("freshclam --foreground --stdout");
  const [comment, setComment] = useState("ClamAV Control job");
  const [msg, setMsg] = useState<string | null>(null);
  const [scanRoot, setScanRoot] = useState("");
  const [cronBlocked, setCronBlocked] = useState(false);

  const presets = buildPresets(scanRoot);

  const load = useCallback(async () => {
    setMsg(null);
    try {
      const h = await api("/api/health");
      if (h.ok) {
        const hj = (await h.json()) as Health;
        setScanRoot(hj.paths?.scanRoot || "");
      }
      const r = await api("/api/cron");
      if (r.status === 501) {
        setCronBlocked(true);
        setJobs([]);
        setRaw("");
        return;
      }
      setCronBlocked(false);
      if (!r.ok) throw new Error(await r.text());
      const j = await r.json();
      setJobs(j.jobs || []);
      setRaw(j.raw || "");
    } catch (e) {
      setMsg(String(e));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const add = async () => {
    setMsg(null);
    try {
      const r = await api("/api/cron", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ schedule, command, comment }),
      });
      if (!r.ok) throw new Error(await r.text());
      await load();
      setMsg(t("cron.jobAdded"));
    } catch (e) {
      setMsg(String(e));
    }
  };

  const remove = async (id: number) => {
    setMsg(null);
    try {
      const r = await api(`/api/cron/${id}`, { method: "DELETE" });
      if (!r.ok) throw new Error(await r.text());
      await load();
      setMsg(t("cron.jobRemoved"));
    } catch (e) {
      setMsg(String(e));
    }
  };

  if (cronBlocked) {
    return (
      <div className="card fade-in">
        <p className="hint">
          {t("cron.windowsHint")}
        </p>
      </div>
    );
  }

  return (
    <div className="card fade-in">
      <div className={`schedule-status-banner ${jobs.length > 0 ? "has-jobs" : ""}`}>
        <div>
          <div className="count" aria-live="polite">
            {jobs.length}
          </div>
        </div>
        <div className="label">
          {jobs.length === 0
            ? t("cron.noJobs")
            : t("cron.manyJobs", { count: jobs.length })}
        </div>
      </div>

      <p className="hint cron-format-hint">
        {t("cron.format")}
      </p>

      <p className="section-label">{t("cron.quickPresets")}</p>
      <div className="preset-grid">
        {presets.map((p) => (
          <button
            key={p.title}
            type="button"
            className="preset-btn"
            onClick={() => {
              setSchedule(p.schedule);
              setCommand(p.command);
              setComment(p.comment);
            }}
          >
            <strong>{p.title}</strong>
            <span className="preset-desc">{p.desc}</span>
          </button>
        ))}
      </div>

      <label htmlFor="sched">{t("cron.when")}</label>
      <input
        id="sched"
        type="text"
        value={schedule}
        onChange={(e) => setSchedule(e.target.value)}
        placeholder="0 3 * * *"
        className="cron-input"
      />
      <label htmlFor="cmd">{t("cron.command")}</label>
      <input
        id="cmd"
        type="text"
        value={command}
        onChange={(e) => setCommand(e.target.value)}
        className="cron-input"
      />
      <label htmlFor="cmt">{t("cron.note")}</label>
      <input
        id="cmt"
        type="text"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        className="cron-input cron-input-last"
      />
      <div className="action-grid">
        <button type="button" className="btn btn-primary" onClick={add}>
          <Plus size={14} aria-hidden /> {t("cron.add")}
        </button>
        <button type="button" className="btn btn-ghost" onClick={load}>
          <RefreshCw size={14} aria-hidden /> {t("cron.refreshList")}
        </button>
      </div>

      {msg && <p className="hint">{msg}</p>}

      <p className="section-label section-gap">{t("cron.activeScans")}</p>
      {jobs.length === 0 && (
        <EmptyState icon={CalendarClock} title={t("cron.noJobsYet")}>
          {t("cron.noJobsHint")}
        </EmptyState>
      )}
      {jobs.length > 0 && (
        <div className="cron-job-list">
          {jobs.map((j, index) => (
            <div key={j.id} className="timer-job-card">
              <div>
                <div className="job-meta">{t("cron.jobNumber", { n: index + 1 })}</div>
                <div className="job-line">{j.line}</div>
              </div>
              <button type="button" className="btn btn-danger" onClick={() => remove(j.id)}>
                {t("cron.remove")}
              </button>
            </div>
          ))}
        </div>
      )}

      <details className="advanced">
        <summary>{t("cron.rawCrontab")}</summary>
        <pre className="log-box log-box-tall">
          {raw || t("common.empty")}
        </pre>
      </details>
    </div>
  );
}
