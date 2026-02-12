import { useState, useEffect } from "react";
import { fetchAllProjects } from "./api/fetchProjects";
import StatsCards from "./components/StatsCards";
import ProjectsTable from "./components/ProjectsTable";
import {
  PriceDistributionChart,
  MicromarketChart,
  DeveloperChart,
  TypologyChart,
  PossessionTimelineChart,
  PriceByMicromarketChart,
  PopularityChart,
} from "./components/Charts";
import "./App.css";

function App() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState({ page: 0, total: 0, count: 0 });

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await fetchAllProjects((page, total, count) => {
          if (!cancelled) setProgress({ page, total, count });
        });
        if (!cancelled) {
          setProjects(data.projects);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader"></div>
        <h2>Loading Projects...</h2>
        {progress.total > 0 && (
          <p className="loading-progress">
            Fetching page {progress.page} of {progress.total} ({progress.count}{" "}
            projects loaded)
          </p>
        )}
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-screen">
        <h2>Error loading data</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>PropSoch Dashboard</h1>
          <p className="subtitle">
            Real Estate Market Analytics &middot; {projects.length} Projects
          </p>
        </div>
      </header>

      <main className="dashboard-content">
        <StatsCards projects={projects} />

        <div className="charts-row">
          <PriceDistributionChart projects={projects} />
          <PopularityChart projects={projects} />
        </div>

        <div className="charts-row">
          <MicromarketChart projects={projects} />
          <PriceByMicromarketChart projects={projects} />
        </div>

        <div className="charts-row">
          <DeveloperChart projects={projects} />
          <TypologyChart projects={projects} />
        </div>

        <div className="charts-row single">
          <PossessionTimelineChart projects={projects} />
        </div>

        <ProjectsTable projects={projects} />
      </main>
    </div>
  );
}

export default App;
