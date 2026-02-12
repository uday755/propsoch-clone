export default function StatsCards({ projects }) {
  const totalProjects = projects.length;

  const avgPrice =
    projects.reduce((sum, p) => sum + (p.minPrice + p.maxPrice) / 2, 0) /
    totalProjects;

  const avgPropScore =
    projects.reduce((sum, p) => sum + (p.propscore || 0), 0) / totalProjects;

  const avgArea =
    projects.reduce(
      (sum, p) => sum + (p.minSaleableArea + p.maxSaleableArea) / 2,
      0
    ) / totalProjects;

  const uniqueDevelopers = new Set(projects.map((p) => p.developerName)).size;
  const uniqueMicromarkets = new Set(projects.map((p) => p.micromarket)).size;

  const formatPrice = (val) => {
    if (val >= 10000000) return `${(val / 10000000).toFixed(2)} Cr`;
    if (val >= 100000) return `${(val / 100000).toFixed(2)} L`;
    return val.toLocaleString("en-IN");
  };

  const cards = [
    {
      label: "Total Projects",
      value: totalProjects,
      icon: "🏗️",
      color: "#4f46e5",
    },
    {
      label: "Avg Price",
      value: `₹${formatPrice(avgPrice)}`,
      icon: "💰",
      color: "#059669",
    },
    {
      label: "Avg PropScore",
      value: avgPropScore.toFixed(2),
      icon: "⭐",
      color: "#d97706",
    },
    {
      label: "Avg Area (sq ft)",
      value: Math.round(avgArea).toLocaleString(),
      icon: "📐",
      color: "#dc2626",
    },
    {
      label: "Developers",
      value: uniqueDevelopers,
      icon: "🏢",
      color: "#7c3aed",
    },
    {
      label: "Micromarkets",
      value: uniqueMicromarkets,
      icon: "📍",
      color: "#0891b2",
    },
  ];

  return (
    <div className="stats-grid">
      {cards.map((card) => (
        <div key={card.label} className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: card.color }}>
            {card.icon}
          </div>
          <div className="stat-info">
            <span className="stat-value">{card.value}</span>
            <span className="stat-label">{card.label}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
