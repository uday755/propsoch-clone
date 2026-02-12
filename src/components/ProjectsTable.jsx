import { useState, useMemo } from "react";

function formatPrice(val) {
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
  if (val >= 100000) return `₹${(val / 100000).toFixed(0)} L`;
  return `₹${val.toLocaleString("en-IN")}`;
}

function escapeCsvField(value) {
  const str = String(value ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function exportToCsv(projects) {
  const headers = [
    "ID",
    "Name",
    "Developer",
    "Micromarket",
    "City",
    "Type",
    "Min Price",
    "Max Price",
    "Min Area (sq ft)",
    "Max Area (sq ft)",
    "Typologies",
    "PropScore",
    "Popularity",
    "Possession Date",
    "Land Area (acres)",
    "Status",
    "Latitude",
    "Longitude",
  ];

  const rows = projects.map((p) => [
    p.id,
    p.name,
    p.developerName,
    p.micromarket,
    p.city,
    p.type,
    p.minPrice,
    p.maxPrice,
    p.minSaleableArea,
    p.maxSaleableArea,
    (p.typologies || []).join(" | "),
    p.propscore,
    p.popularity,
    p.possessionDate
      ? new Date(p.possessionDate).toLocaleDateString("en-IN")
      : "",
    p.landArea,
    p.projectStatus,
    p.latitude,
    p.longitude,
  ]);

  const csvContent =
    [headers.map(escapeCsvField).join(",")]
      .concat(rows.map((row) => row.map(escapeCsvField).join(",")))
      .join("\n");

  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `propsoch-projects-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function ProjectsTable({ projects }) {
  const [sortField, setSortField] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [popularityFilter, setPopularityFilter] = useState("all");

  const types = useMemo(
    () => ["all", ...new Set(projects.map((p) => p.type).filter(Boolean))],
    [projects]
  );
  const popularities = useMemo(
    () => ["all", ...new Set(projects.map((p) => p.popularity).filter(Boolean))],
    [projects]
  );

  const filtered = useMemo(() => {
    let result = projects;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.developerName?.toLowerCase().includes(q) ||
          p.micromarket?.toLowerCase().includes(q) ||
          p.city?.toLowerCase().includes(q)
      );
    }
    if (typeFilter !== "all") {
      result = result.filter((p) => p.type === typeFilter);
    }
    if (popularityFilter !== "all") {
      result = result.filter((p) => p.popularity === popularityFilter);
    }
    return result;
  }, [projects, search, typeFilter, popularityFilter]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      let aVal, bVal;
      switch (sortField) {
        case "name":
          aVal = a.name || "";
          bVal = b.name || "";
          break;
        case "price":
          aVal = (a.minPrice + a.maxPrice) / 2;
          bVal = (b.minPrice + b.maxPrice) / 2;
          break;
        case "area":
          aVal = (a.minSaleableArea + a.maxSaleableArea) / 2;
          bVal = (b.minSaleableArea + b.maxSaleableArea) / 2;
          break;
        case "propscore":
          aVal = a.propscore || 0;
          bVal = b.propscore || 0;
          break;
        case "developer":
          aVal = a.developerName || "";
          bVal = b.developerName || "";
          break;
        case "micromarket":
          aVal = a.micromarket || "";
          bVal = b.micromarket || "";
          break;
        case "possession":
          aVal = a.possessionDate || "";
          bVal = b.possessionDate || "";
          break;
        default:
          return 0;
      }
      if (typeof aVal === "string") {
        return sortOrder === "asc"
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }
      return sortOrder === "asc" ? aVal - bVal : bVal - aVal;
    });
  }, [filtered, sortField, sortOrder]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <span className="sort-icon">↕</span>;
    return (
      <span className="sort-icon active">
        {sortOrder === "asc" ? "↑" : "↓"}
      </span>
    );
  };

  return (
    <div className="table-card">
      <div className="table-header">
        <h3>All Projects ({filtered.length})</h3>
        <div className="table-controls">
          <input
            type="text"
            placeholder="Search projects, developer, location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="filter-select"
          >
            {types.map((t) => (
              <option key={t} value={t}>
                {t === "all" ? "All Types" : t}
              </option>
            ))}
          </select>
          <select
            value={popularityFilter}
            onChange={(e) => setPopularityFilter(e.target.value)}
            className="filter-select"
          >
            {popularities.map((p) => (
              <option key={p} value={p}>
                {p === "all" ? "All Popularity" : `Grade ${p}`}
              </option>
            ))}
          </select>
          <button
            className="export-btn"
            onClick={() => exportToCsv(sorted)}
          >
            Export CSV ({sorted.length})
          </button>
        </div>
      </div>
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th onClick={() => handleSort("name")}>
                Project <SortIcon field="name" />
              </th>
              <th onClick={() => handleSort("developer")}>
                Developer <SortIcon field="developer" />
              </th>
              <th onClick={() => handleSort("micromarket")}>
                Location <SortIcon field="micromarket" />
              </th>
              <th onClick={() => handleSort("price")}>
                Price Range <SortIcon field="price" />
              </th>
              <th onClick={() => handleSort("area")}>
                Area (sq ft) <SortIcon field="area" />
              </th>
              <th>Typologies</th>
              <th onClick={() => handleSort("propscore")}>
                PropScore <SortIcon field="propscore" />
              </th>
              <th onClick={() => handleSort("possession")}>
                Possession <SortIcon field="possession" />
              </th>
              <th>Type</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((p) => (
              <tr key={p.id}>
                <td>
                  <div className="project-name-cell">
                    {p.image && (
                      <img
                        src={p.image}
                        alt={p.alt || p.name}
                        className="project-thumb"
                      />
                    )}
                    <span>{p.name}</span>
                  </div>
                </td>
                <td>{p.developerName}</td>
                <td>
                  {p.micromarket}
                  {p.city ? `, ${p.city}` : ""}
                </td>
                <td>
                  {formatPrice(p.minPrice)} - {formatPrice(p.maxPrice)}
                </td>
                <td>
                  {p.minSaleableArea?.toLocaleString()} -{" "}
                  {p.maxSaleableArea?.toLocaleString()}
                </td>
                <td>
                  <div className="typology-tags">
                    {p.typologies?.map((t) => (
                      <span key={t} className="typology-tag">
                        {t}
                      </span>
                    ))}
                  </div>
                </td>
                <td>
                  <span
                    className={`propscore ${p.propscore >= 3.5 ? "high" : p.propscore >= 3 ? "medium" : "low"}`}
                  >
                    {p.propscore?.toFixed(2)}
                  </span>
                </td>
                <td>
                  {p.possessionDate
                    ? new Date(p.possessionDate).toLocaleDateString("en-IN", {
                        month: "short",
                        year: "numeric",
                      })
                    : "N/A"}
                </td>
                <td>
                  <span className="type-badge">{p.type}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
