import { useTranslation } from "react-i18next";

export function InstructionsPanel() {
  const { t } = useTranslation();
  return (
    <div className="card fade-in">
      <p className="hint card-intro">{t("instructions.intro")}</p>

      <details className="help-section" open>
        <summary>{t("instructions.gettingStarted")}</summary>
        <div className="help-body">
          <ol className="instructions-steps">
            <li>{t("instructions.stepInstall")}</li>
            <li>{t("instructions.stepStatus")}</li>
            <li>{t("instructions.stepUpdate")}</li>
            <li>{t("instructions.stepScan")}</li>
          </ol>
        </div>
      </details>

      <details className="help-section">
        <summary>{t("instructions.byOs")}</summary>
        <div className="help-body">
          <div className="instructions-os">
            <section>
              <h3>macOS</h3>
              <p><code>brew install clamav</code> → <code>brew services start clamav</code></p>
            </section>
            <section>
              <h3>Windows</h3>
              <p><a href="https://www.clamav.net/downloads" target="_blank" rel="noreferrer">clamav.net</a></p>
            </section>
            <section>
              <h3>Linux</h3>
              <p><code>apt install clamav clamav-daemon</code> · <code>clamonacc</code></p>
            </section>
          </div>
        </div>
      </details>

      <details className="help-section">
        <summary>{t("instructions.tabs")}</summary>
        <div className="help-body">
          <dl className="tab-explainer">
            <dt>{t("nav.home.label")}</dt><dd>{t("instructions.tabStatus")}</dd>
            <dt>{t("nav.auto-install.label")}</dt><dd>{t("instructions.tabSetup")}</dd>
            <dt>{t("nav.scan.label")}</dt><dd>{t("instructions.tabScan")}</dd>
            <dt>{t("nav.quarantine.label")}</dt><dd>{t("instructions.tabQuarantine")}</dd>
            <dt>{t("nav.cron.label")}</dt><dd>{t("instructions.tabSchedules")}</dd>
            <dt>{t("nav.config.label")}</dt><dd>{t("instructions.tabConfig")}</dd>
            <dt>{t("nav.dns.label")}</dt><dd>{t("instructions.tabDns")}</dd>
            <dt>{t("nav.settings.label")}</dt><dd>{t("instructions.tabSettings")}</dd>
          </dl>
        </div>
      </details>

      <details className="help-section">
        <summary>{t("instructions.privileges")}</summary>
        <div className="help-body">
          <p>{t("instructions.privilegesHint")}</p>
          <ul>
            <li><strong>macOS</strong> — {t("instructions.privilegesMac")}</li>
            <li><strong>Linux</strong> — {t("instructions.privilegesLinux")}</li>
            <li><strong>Windows</strong> — {t("instructions.privilegesWin")}</li>
          </ul>
        </div>
      </details>

      <details className="help-section">
        <summary>{t("instructions.official")}</summary>
        <div className="help-body">
          <ul className="instructions-links">
            <li><a href="https://www.clamav.net/downloads" target="_blank" rel="noreferrer">{t("instructions.downloads")}</a></li>
            <li><a href="https://docs.clamav.net/" target="_blank" rel="noreferrer">{t("instructions.docs")}</a></li>
          </ul>
        </div>
      </details>
    </div>
  );
}
