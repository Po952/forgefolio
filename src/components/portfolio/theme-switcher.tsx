import { THEMES, useTheme } from "./theme-provider";

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  return (
    <div className="flex flex-wrap items-center gap-2">
      {THEMES.map((t) => {
        const active = theme === t.id;
        return (
          <button
            key={t.id}
            onClick={() => setTheme(t.id)}
            className={`group flex items-center gap-2 rounded-[var(--radius)] border px-3 py-2 text-xs font-medium transition ${
              active ? "border-[var(--ring)] bg-[var(--secondary)]" : "border-border hover:border-[var(--ring)]"
            }`}
            aria-pressed={active}
            title={t.tagline}
          >
            <span className="flex">
              {t.swatch.map((c, i) => (
                <span
                  key={i}
                  className="-ml-1 h-4 w-4 rounded-full ring-1 ring-black/20 first:ml-0"
                  style={{ background: c }}
                />
              ))}
            </span>
            <span>{t.label}</span>
          </button>
        );
      })}
    </div>
  );
}