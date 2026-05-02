'use client';

export function LoadingSkeleton({ rows = 3, className = '' }: { rows?: number; className?: string }) {
  return (
    <div className={`skeleton-container ${className}`} aria-busy="true" aria-label="กำลังโหลด...">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton-row" style={{ animationDelay: `${i * 0.1}s` }} />
      ))}
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="card skeleton-card" aria-busy="true">
      <div className="skeleton-row" style={{ width: '40%', height: '14px' }} />
      <div className="skeleton-row" style={{ width: '70%', height: '28px', marginTop: '8px' }} />
      <div className="skeleton-row" style={{ width: '50%', height: '12px', marginTop: '8px' }} />
    </div>
  );
}

export function ChartSkeleton() {
  const heights = [45, 60, 50, 80, 35, 45, 55, 75, 40, 85, 65, 50];
  return (
    <div className="chart-skeleton" aria-busy="true">
      <div className="skeleton-chart-bars">
        {heights.map((h, i) => (
          <div
            key={i}
            className="skeleton-bar"
            style={{ height: `${h}%`, animationDelay: `${i * 0.05}s` }}
          />
        ))}
      </div>
    </div>
  );
}
