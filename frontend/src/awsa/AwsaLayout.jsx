import { Link, Outlet, useLocation } from 'react-router-dom';

export default function AwsaLayout() {
  const { pathname } = useLocation();
  const rightLabel = pathname === '/' ? 'NL2SQL DEMO' : 'BACK TO HOME';
  const rightTo = pathname === '/' ? '/nl2sql' : '/';

  return (
    <div className="awsa-page">
      <header className="awsa-header">
        <div className="awsa-container">
          <div className="awsa-header-inner">
            <Link to="/" className="awsa-logo" aria-label="AWSA Home">
              AWSA
            </Link>
            <Link to={rightTo} className="awsa-header-link">
              {rightLabel}
            </Link>
          </div>
        </div>
      </header>

      <Outlet />
    </div>
  );
}

