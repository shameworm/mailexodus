import type { buildPlaybook } from "@/lib/mcp-tools";

export function MigrationPlaybook({ playbook }: { playbook: ReturnType<typeof buildPlaybook> }) {
  return (
    <div className="playbook">
      <div className="pb-auth">
        <span className="pb-auth-key">01 · authenticate</span>
        <p>{playbook.authenticate.source}</p>
      </div>

      <div className="pb-steps">
        {playbook.steps.map((step) => (
          <div className="pb-step" key={step.group}>
            <div className="pb-step-head">
              <span className="pb-num">{String(step.step).padStart(2, "0")}</span>
              <span className="pb-group">{step.group}</span>
              <span className={`pb-badge ${step.action}`}>
                {step.action === "review" ? "needs review" : "migrates"}
              </span>
            </div>
            <div className="pb-rows">
              <div className="pb-row">
                <span className="pb-key read">read</span>
                <span className="pb-val">{step.read}</span>
              </div>
              <div className="pb-row">
                <span className="pb-key map">map</span>
                <span className="pb-val">{step.map}</span>
              </div>
              <div className="pb-row">
                <span className="pb-key write">write</span>
                <span className="pb-val">{step.write}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="pb-foot">
        <div className="pb-foot-col bad">
          <span className="label">stays behind</span>
          <ul>
            {playbook.cannotMigrate.slice(0, 6).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="pb-foot-col">
          <span className="label">guardrails</span>
          <ul>
            {playbook.guardrails.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
