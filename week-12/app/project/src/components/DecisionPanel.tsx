import type { ExplainResult } from "../explain";
import type { CheckResult } from "../types";

interface DecisionPanelProps {
  result: CheckResult | null;
  submitted: boolean;
  canExplain: boolean;
  explaining: boolean;
  simulateFailure: boolean;
  explanation: ExplainResult | null;
  onSimulateFailureChange: (checked: boolean) => void;
  onExplain: () => void;
}

const DECISION_META = {
  available: {
    title: "Available",
    className: "decision-available",
    icon: "✓",
  },
  unavailable: {
    title: "Unavailable",
    className: "decision-unavailable",
    icon: "✕",
  },
  invalid: {
    title: "Check your input",
    className: "decision-invalid",
    icon: "!",
  },
} as const;

export function DecisionPanel({
  result,
  submitted,
  canExplain,
  explaining,
  simulateFailure,
  explanation,
  onSimulateFailureChange,
  onExplain,
}: DecisionPanelProps) {
  if (!submitted || !result) {
    return (
      <div className="decision-panel empty">
        <p className="decision-placeholder">
          Set current time, start time, duration (minutes), and room status, then select Check availability.
        </p>
      </div>
    );
  }

  const meta = DECISION_META[result.decision];
  const isAvailable = result.isAvailable ?? result.decision === "available";
  return (
    <div className={`decision-panel ${meta.className}`} role="status" aria-live="polite">
      <div className="decision-head">
        <span className="decision-icon" aria-hidden="true">{meta.icon}</span>
        <div className="decision-body">
          <h2 className="decision-title">{meta.title}</h2>
          <p className="decision-reason">{result.reason}</p>
          <div className="contract-outputs">
            <span className="contract-pill">
              <strong>isAvailable:</strong> <code>{String(isAvailable)}</code>
            </span>
            {result.reasonCode && (
              <span className="contract-pill">
                <strong>reasonCode:</strong> <code>{result.reasonCode}</code>
              </span>
            )}
          </div>
        </div>
      </div>
      <p className="decision-note">
        This is a read-only check — existing bookings are not modified.
      </p>

      <div className="explain-section">
        <div className="explain-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onExplain}
            disabled={!canExplain || explaining}
          >
            Explain availability
          </button>
          <label className="simulate-failure-label">
            <input
              type="checkbox"
              checked={simulateFailure}
              onChange={(e) => onSimulateFailureChange(e.target.checked)}
            />
            <span>Simulate API failure</span>
          </label>
        </div>

        {explaining && (
          <p className="explanation-loading">Generating explanation…</p>
        )}

        {explanation && (
          <div className="explanation-card">
            <p className="explanation-badge">
              {explanation.usedFallback
                ? "Generated explanation (fallback), not a booking decision"
                : "Generated explanation (mock), not a booking decision"}
            </p>
            <p className="explanation-body">{explanation.explanation}</p>
          </div>
        )}
      </div>
    </div>
  );
}
