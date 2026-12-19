import i18n from "../i18n";
import type { Health } from "./types";

export type ProtectionProblem = {
  id: "install" | "realtime" | "firewall";
  text: string;
  short: string;
};

/** Single source of truth for "is this device protected?" — used by the
 *  Status hero and the sidebar badge so they can never disagree.
 *
 *  The clamd daemon is deliberately not a problem here: the Scan tab and
 *  real-time protection run standalone `clamscan`, so a stopped daemon only
 *  affects scheduled (cron) scans, which call `clamdscan`. */
export function protectionProblems(health: Health | null): ProtectionProblem[] {
  if (!health) return [];
  const c = health.clamav;
  const installed = !!c?.freshclamInstalled && !!c?.clamdscanInstalled;
  const problems: ProtectionProblem[] = [];
  if (!installed) {
    problems.push({
      id: "install",
      text: i18n.t("health.installText"),
      short: i18n.t("health.installShort"),
    });
  }
  if (installed && !health.realtimeMonitor?.running) {
    problems.push({
      id: "realtime",
      text: i18n.t("health.realtimeText"),
      short: i18n.t("health.realtimeShort"),
    });
  }
  if (health.firewall?.active === false) {
    problems.push({
      id: "firewall",
      text: i18n.t("health.firewallText"),
      short: i18n.t("health.firewallShort"),
    });
  }
  return problems;
}
