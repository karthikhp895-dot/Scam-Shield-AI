export function RiskChart({ riskBreakdown, totalChecks }) {
  const rows = [
    { label: 'High Risk', key: 'High', className: 'risk-high' },
    { label: 'Medium Risk', key: 'Medium', className: 'risk-medium' },
    { label: 'Low Risk', key: 'Low', className: 'risk-low' },
  ];

  return (
    <div className="chart-bars" role="img" aria-label="Risk level breakdown chart">
      {rows.map((row) => {
        const count = riskBreakdown?.[row.key] || 0;
        const percent = totalChecks > 0 ? Math.round((count / totalChecks) * 100) : 0;

        return (
          <div key={row.key} className="chart-row">
            <div className="chart-row-header">
              <span>{row.label}</span>
              <span>
                {count} ({percent}%)
              </span>
            </div>
            <div className="progress-track">
              <div
                className={`progress-fill ${row.className}`}
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
