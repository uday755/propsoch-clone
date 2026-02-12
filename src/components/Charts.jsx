import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
} from "recharts";

const COLORS = [
  "#4f46e5",
  "#059669",
  "#d97706",
  "#dc2626",
  "#7c3aed",
  "#0891b2",
  "#db2777",
  "#65a30d",
  "#ea580c",
  "#2563eb",
  "#9333ea",
  "#0d9488",
];

function formatPrice(val) {
  if (val >= 10000000) return `${(val / 10000000).toFixed(1)}Cr`;
  if (val >= 100000) return `${(val / 100000).toFixed(0)}L`;
  return val.toLocaleString("en-IN");
}

const CustomTooltip = ({ active, payload, label, formatter }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <p className="chart-tooltip-label">{label}</p>
      {payload.map((entry, i) => (
        <p key={i} style={{ color: entry.color }}>
          {entry.name}: {formatter ? formatter(entry.value) : entry.value}
        </p>
      ))}
    </div>
  );
};

export function PriceDistributionChart({ projects }) {
  const ranges = [
    { label: "1.5-2 Cr", min: 15000000, max: 20000000 },
    { label: "2-2.5 Cr", min: 20000000, max: 25000000 },
    { label: "2.5-3 Cr", min: 25000000, max: 30000000 },
    { label: "3-3.5 Cr", min: 30000000, max: 35000000 },
    { label: "3.5-4 Cr", min: 35000000, max: 40000000 },
    { label: "4-5 Cr", min: 40000000, max: 50000000 },
  ];

  const data = ranges.map((r) => ({
    range: r.label,
    count: projects.filter((p) => {
      const avg = (p.minPrice + p.maxPrice) / 2;
      return avg >= r.min && avg < r.max;
    }).length,
  }));

  return (
    <div className="chart-card">
      <h3>Price Distribution</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="range" tick={{ fontSize: 12 }} />
          <YAxis />
          <Tooltip />
          <Bar dataKey="count" fill="#4f46e5" radius={[4, 4, 0, 0]} name="Projects" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MicromarketChart({ projects }) {
  const counts = {};
  projects.forEach((p) => {
    counts[p.micromarket] = (counts[p.micromarket] || 0) + 1;
  });

  const data = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([name, count]) => ({ name, count }));

  return (
    <div className="chart-card">
      <h3>Top Micromarkets (by project count)</h3>
      <ResponsiveContainer width="100%" height={400}>
        <BarChart data={data} layout="vertical" margin={{ left: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis type="number" />
          <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={140} />
          <Tooltip />
          <Bar dataKey="count" fill="#059669" radius={[0, 4, 4, 0]} name="Projects" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DeveloperChart({ projects }) {
  const counts = {};
  projects.forEach((p) => {
    counts[p.developerName] = (counts[p.developerName] || 0) + 1;
  });

  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const top10 = sorted.slice(0, 10);
  const othersCount = sorted.slice(10).reduce((sum, [, c]) => sum + c, 0);
  if (othersCount > 0) top10.push(["Others", othersCount]);

  const data = top10.map(([name, value]) => ({ name, value }));

  return (
    <div className="chart-card">
      <h3>Projects by Developer</h3>
      <ResponsiveContainer width="100%" height={350}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            outerRadius={120}
            dataKey="value"
            label={({ name, percent }) =>
              `${name.length > 15 ? name.slice(0, 15) + "…" : name} (${(percent * 100).toFixed(0)}%)`
            }
            labelLine={{ strokeWidth: 1 }}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function TypologyChart({ projects }) {
  const counts = {};
  projects.forEach((p) => {
    p.typologies?.forEach((t) => {
      counts[t] = (counts[t] || 0) + 1;
    });
  });

  const data = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([name, value]) => ({ name, value }));

  return (
    <div className="chart-card">
      <h3>Typology Distribution</h3>
      <ResponsiveContainer width="100%" height={350}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            outerRadius={120}
            dataKey="value"
            label={({ name, percent }) =>
              `${name} (${(percent * 100).toFixed(0)}%)`
            }
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PossessionTimelineChart({ projects }) {
  const yearCounts = {};
  projects.forEach((p) => {
    if (p.possessionDate) {
      const year = new Date(p.possessionDate).getFullYear();
      if (year >= 2025 && year <= 2035) {
        yearCounts[year] = (yearCounts[year] || 0) + 1;
      }
    }
  });

  const data = Object.entries(yearCounts)
    .sort((a, b) => a[0] - b[0])
    .map(([year, count]) => ({ year, count }));

  return (
    <div className="chart-card">
      <h3>Possession Year Timeline</h3>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="year" />
          <YAxis />
          <Tooltip />
          <Area
            type="monotone"
            dataKey="count"
            stroke="#7c3aed"
            fill="#7c3aed"
            fillOpacity={0.3}
            name="Projects"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PriceByMicromarketChart({ projects }) {
  const micromarketPrices = {};
  projects.forEach((p) => {
    if (!micromarketPrices[p.micromarket]) {
      micromarketPrices[p.micromarket] = { total: 0, count: 0 };
    }
    micromarketPrices[p.micromarket].total += (p.minPrice + p.maxPrice) / 2;
    micromarketPrices[p.micromarket].count += 1;
  });

  const data = Object.entries(micromarketPrices)
    .map(([name, { total, count }]) => ({
      name,
      avgPrice: Math.round(total / count),
    }))
    .sort((a, b) => b.avgPrice - a.avgPrice)
    .slice(0, 15);

  return (
    <div className="chart-card">
      <h3>Avg Price by Micromarket (Top 15)</h3>
      <ResponsiveContainer width="100%" height={400}>
        <BarChart data={data} layout="vertical" margin={{ left: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis type="number" tickFormatter={formatPrice} />
          <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={140} />
          <Tooltip
            content={
              <CustomTooltip formatter={(v) => `₹${formatPrice(v)}`} />
            }
          />
          <Bar dataKey="avgPrice" fill="#d97706" radius={[0, 4, 4, 0]} name="Avg Price" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PopularityChart({ projects }) {
  const counts = {};
  projects.forEach((p) => {
    const pop = p.popularity || "N/A";
    counts[pop] = (counts[pop] || 0) + 1;
  });

  const order = ["A", "B", "C", "D", "N/A"];
  const data = order
    .filter((k) => counts[k])
    .map((name) => ({ name, value: counts[name] }));

  const popColors = { A: "#059669", B: "#2563eb", C: "#d97706", D: "#dc2626", "N/A": "#6b7280" };

  return (
    <div className="chart-card">
      <h3>Popularity Rating</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="value" name="Projects" radius={[4, 4, 0, 0]}>
            {data.map((entry, i) => (
              <Cell key={i} fill={popColors[entry.name] || COLORS[i]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
