import React from 'react';

export default function StatisticsCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendType = 'neutral',
  accent = 'blue',
  onClick,
}) {
  const Component = onClick ? 'button' : 'div';

  return (
    <Component
      type={onClick ? 'button' : undefined}
      className={`stat-card accent-${accent} ${onClick ? 'clickable' : ''}`}
      onClick={onClick}
    >
      <div className="stat-card-top">
        <span className="stat-label">{title}</span>
        <div className="stat-icon-wrap" aria-hidden="true">
          <Icon size={20} />
        </div>
      </div>

      <div className="stat-value-row">
        <span className="stat-value">{value}</span>
        {trend && (
          <span className={`stat-trend ${trendType}`}>{trend}</span>
        )}
      </div>

      {subtitle && <span className="stat-subtitle">{subtitle}</span>}
    </Component>
  );
}
