import { useState } from "react";

const DEFAULTS = {
  name: "",
  description: "",
  manager: "",
  days_elapsed: 30,
  days_total: 90,
  progress_percent: 30,
  planned_progress_percent: 33,
  milestone_delay_days: 0,
  budget_planned: 50000,
  budget_spent: 15000,
  team_size: 5,
  team_capacity_hours: 200,
  team_allocated_hours: 200,
  team_attrition_risk: 0.1,
  critical_tasks_total: 5,
  critical_tasks_without_backup: 0,
  technical_complexity: 3,
  requirement_change_frequency: 1,
  open_blocking_issues: 0,
};

const Field = ({ label, hint, children }) => (
  <label className="block">
    <span className="text-xs text-muted">{label}</span>
    {children}
    {hint && <span className="block text-[11px] text-muted/70 mt-1">{hint}</span>}
  </label>
);

const inputCls =
  "mt-1.5 w-full bg-surface2 border border-hairline rounded-lg px-3 py-2 text-sm text-ink outline-none focus:border-signal transition-colors";

function Section({ title, children }) {
  return (
    <div className="mb-7">
      <h3 className="font-display text-sm font-semibold text-ink/90 mb-3 tracking-tight">{title}</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{children}</div>
    </div>
  );
}

export default function ProjectForm({ initial, onSubmit, submitLabel = "Create project & run assessment" }) {
  const [form, setForm] = useState({ ...DEFAULTS, ...(initial || {}) });
  const [saving, setSaving] = useState(false);

  const set = (key) => (e) => {
    const raw = e.target.value;
    const isNumberField = typeof DEFAULTS[key] === "number";
    setForm((f) => ({ ...f, [key]: isNumberField ? Number(raw) : raw }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSubmit(form);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl">
      <Section title="Overview">
        <Field label="Project name">
          <input required className={inputCls} value={form.name} onChange={set("name")} placeholder="Aurora Platform Migration" />
        </Field>
        <Field label="Project manager">
          <input className={inputCls} value={form.manager} onChange={set("manager")} placeholder="Priya N." />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Description">
            <textarea className={inputCls} rows={2} value={form.description} onChange={set("description")} />
          </Field>
        </div>
      </Section>

      <Section title="Timeline">
        <Field label="Days elapsed">
          <input type="number" min="0" className={inputCls} value={form.days_elapsed} onChange={set("days_elapsed")} />
        </Field>
        <Field label="Total planned days">
          <input type="number" min="1" className={inputCls} value={form.days_total} onChange={set("days_total")} />
        </Field>
        <Field label="Actual progress (%)">
          <input type="number" min="0" max="100" className={inputCls} value={form.progress_percent} onChange={set("progress_percent")} />
        </Field>
        <Field label="Planned progress by now (%)" hint="What % complete you'd expect at this point in the schedule">
          <input
            type="number"
            min="0"
            max="100"
            className={inputCls}
            value={form.planned_progress_percent}
            onChange={set("planned_progress_percent")}
          />
        </Field>
        <Field label="Milestone delay (days)">
          <input type="number" className={inputCls} value={form.milestone_delay_days} onChange={set("milestone_delay_days")} />
        </Field>
      </Section>

      <Section title="Budget">
        <Field label="Planned budget ($)">
          <input type="number" min="0" className={inputCls} value={form.budget_planned} onChange={set("budget_planned")} />
        </Field>
        <Field label="Spent so far ($)">
          <input type="number" min="0" className={inputCls} value={form.budget_spent} onChange={set("budget_spent")} />
        </Field>
      </Section>

      <Section title="Team & resources">
        <Field label="Team size (people)">
          <input type="number" min="1" className={inputCls} value={form.team_size} onChange={set("team_size")} />
        </Field>
        <Field label="Team attrition risk" hint="0 = stable team, 1 = very likely to lose people">
          <input
            type="number"
            step="0.05"
            min="0"
            max="1"
            className={inputCls}
            value={form.team_attrition_risk}
            onChange={set("team_attrition_risk")}
          />
        </Field>
        <Field label="Weekly capacity (hours)">
          <input type="number" min="1" className={inputCls} value={form.team_capacity_hours} onChange={set("team_capacity_hours")} />
        </Field>
        <Field label="Weekly allocated/demanded (hours)" hint="Above capacity = team is overloaded">
          <input type="number" min="0" className={inputCls} value={form.team_allocated_hours} onChange={set("team_allocated_hours")} />
        </Field>
      </Section>

      <Section title="Delivery risk factors">
        <Field label="Critical tasks (total)">
          <input type="number" min="0" className={inputCls} value={form.critical_tasks_total} onChange={set("critical_tasks_total")} />
        </Field>
        <Field label="Critical tasks with no backup owner">
          <input
            type="number"
            min="0"
            className={inputCls}
            value={form.critical_tasks_without_backup}
            onChange={set("critical_tasks_without_backup")}
          />
        </Field>
        <Field label="Technical complexity (1-5)">
          <input
            type="number"
            min="1"
            max="5"
            className={inputCls}
            value={form.technical_complexity}
            onChange={set("technical_complexity")}
          />
        </Field>
        <Field label="Requirement changes / month">
          <input
            type="number"
            min="0"
            className={inputCls}
            value={form.requirement_change_frequency}
            onChange={set("requirement_change_frequency")}
          />
        </Field>
        <Field label="Open blocking issues">
          <input type="number" min="0" className={inputCls} value={form.open_blocking_issues} onChange={set("open_blocking_issues")} />
        </Field>
      </Section>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 bg-signal hover:bg-signal/90 disabled:opacity-60 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors"
      >
        {saving ? "Running risk engine…" : submitLabel}
      </button>
    </form>
  );
}
