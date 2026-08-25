import { NavLink } from "react-router-dom";

const navItem =
  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors";

export default function Sidebar() {
  return (
    <aside className="w-60 shrink-0 border-r border-hairline bg-surface/60 flex flex-col h-screen sticky top-0">
      <div className="px-5 py-6">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-7 w-7 items-center justify-center rounded-md bg-signal/15 border border-signal/30">
            <span className="h-2 w-2 rounded-full bg-signal shadow-[0_0_8px_2px_rgba(76,141,255,0.6)]" />
          </span>
          <div className="leading-tight">
            <div className="font-display font-semibold text-[15px] tracking-tight">RiskGuard AI</div>
            <div className="text-[10px] text-muted tracking-wider uppercase">Risk Manager</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `${navItem} ${isActive ? "bg-surface2 text-ink" : "text-muted hover:text-ink hover:bg-surface2/60"}`
          }
        >
          <span aria-hidden="true">◈</span> Dashboard
        </NavLink>
        <NavLink
          to="/new"
          className={({ isActive }) =>
            `${navItem} ${isActive ? "bg-surface2 text-ink" : "text-muted hover:text-ink hover:bg-surface2/60"}`
          }
        >
          <span aria-hidden="true">+</span> New Project
        </NavLink>
      </nav>

      <div className="px-5 py-5 border-t border-hairline">
        <div className="text-[11px] text-muted leading-relaxed">
          Predict. Explain. Prevent.
          <br />
          Decision-tree risk engine v1.0
        </div>
      </div>
    </aside>
  );
}
