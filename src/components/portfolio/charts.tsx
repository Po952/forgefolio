import { Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { getChartPalette, useTheme } from "./theme-provider";

export function LanguageOrbit({ data }: { data: { name: string; value: number }[] }) {
  const { theme } = useTheme();
  const palette = getChartPalette(theme);
  if (!data.length) return <Empty label="No language data" />;
  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius={45}
          outerRadius={85}
          paddingAngle={2}
          stroke="var(--card)"
        >
          {data.map((_, i) => (
            <Cell key={i} fill={palette[i % palette.length]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            background: "var(--popover)",
            border: "1px solid var(--border)",
            color: "var(--popover-foreground)",
            borderRadius: 8,
            fontSize: 12,
          }}
          formatter={(v: number, n) => [`${v}%`, n as string]}
        />
        <Legend wrapperStyle={{ fontSize: 11, color: "var(--muted-foreground)" }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function ContributionActivity({ data }: { data: { date: string; updates: number; stars: number }[] }) {
  const { theme } = useTheme();
  const palette = getChartPalette(theme);
  if (!data.length) return <Empty label="Not enough activity yet" />;
  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
        <XAxis dataKey="date" stroke="var(--muted-foreground)" tick={{ fontSize: 10 }} />
        <YAxis stroke="var(--muted-foreground)" tick={{ fontSize: 10 }} />
        <Tooltip
          contentStyle={{
            background: "var(--popover)",
            border: "1px solid var(--border)",
            color: "var(--popover-foreground)",
            borderRadius: 8,
            fontSize: 12,
          }}
        />
        <Line type="monotone" dataKey="updates" stroke={palette[0]} strokeWidth={2.5} dot={false} />
        <Line type="monotone" dataKey="stars" stroke={palette[1]} strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

function Empty({ label }: { label: string }) {
  return (
    <div className="flex h-[220px] items-center justify-center text-xs text-muted-foreground">
      {label}
    </div>
  );
}