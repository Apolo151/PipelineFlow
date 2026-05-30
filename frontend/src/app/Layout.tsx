import { Link, Outlet } from 'react-router-dom';

export default function Layout() {
  return (
    <div className="app-layout">
      <header className="navbar">
        <Link to="/runs" className="brand">
          PipelineFlow
        </Link>
        <nav>
          <Link to="/runs">Runs</Link>
        </nav>
      </header>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
