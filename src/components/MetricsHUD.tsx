/**
 * Affichage des métriques temps réel
 */

import React from 'react';
import type { SimulationMetrics } from '../simulation/types';

interface MetricsHUDProps {
  metrics: SimulationMetrics;
}

export const MetricsHUD: React.FC<MetricsHUDProps> = ({ metrics }) => {
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const informedPercent = Math.round((metrics.informedAnts / metrics.activeAnts) * 100) || 0;
  const experiencedPercent = Math.round((metrics.experiencedAnts / metrics.activeAnts) * 100) || 0;

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>📈 MÉTRIQUES</h3>

      <div style={styles.metricsGrid}>
        <Metric icon="⏱️" label="Temps" value={formatTime(metrics.time)} />

        <Metric
          icon="🐜"
          label="Fourmis actives"
          value={metrics.activeAnts.toString()}
        />

        <Metric
          icon="💡"
          label="Fourmis informées"
          value={`${metrics.informedAnts} (${informedPercent}%)`}
        />

        <Metric
          icon="🎓"
          label="Fourmis expérimentées"
          value={`${metrics.experiencedAnts} (${experiencedPercent}%)`}
        />

        <Metric
          icon="🍔"
          label="Nourriture collectée"
          value={metrics.totalFoodCollected.toString()}
        />

        <Metric
          icon="📊"
          label="Taux propagation"
          value={`${Math.round(metrics.propagationRate)}%`}
        />

        <Metric
          icon="🤝"
          label="Contacts/minute"
          value={Math.round(metrics.contactsPerMinute).toLocaleString()}
        />
      </div>

      {/* Distribution par source */}
      {metrics.foodBySource.size > 0 && (
        <div style={styles.sourceDistribution}>
          <h4 style={styles.subTitle}>Distribution par source</h4>
          {Array.from(metrics.foodBySource.entries()).map(([sourceId, count]) => {
            const percent = metrics.totalFoodCollected > 0
              ? Math.round((count / metrics.totalFoodCollected) * 100)
              : 0;
            return (
              <div key={sourceId} style={styles.sourceRow}>
                <span>📍 Source {sourceId + 1}:</span>
                <span style={styles.sourceValue}>
                  {count} unités ({percent}%)
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface MetricProps {
  icon: string;
  label: string;
  value: string;
}

const Metric: React.FC<MetricProps> = ({ icon, label, value }) => (
  <div style={styles.metric}>
    <div style={styles.metricIcon}>{icon}</div>
    <div style={styles.metricContent}>
      <div style={styles.metricLabel}>{label}</div>
      <div style={styles.metricValue}>{value}</div>
    </div>
  </div>
);

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    width: '300px',
    backgroundColor: 'white',
    border: '2px solid #dee2e6',
    borderRadius: '8px',
    padding: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
  },
  title: {
    fontSize: '14px',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    color: '#495057',
    marginBottom: '16px',
    letterSpacing: '0.5px'
  },
  metricsGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  metric: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '8px',
    backgroundColor: '#f8f9fa',
    borderRadius: '6px'
  },
  metricIcon: {
    fontSize: '20px',
    minWidth: '24px',
    textAlign: 'center'
  },
  metricContent: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '2px'
  },
  metricLabel: {
    fontSize: '11px',
    color: '#6c757d',
    fontWeight: 500
  },
  metricValue: {
    fontSize: '15px',
    color: '#212529',
    fontWeight: 'bold'
  },
  sourceDistribution: {
    marginTop: '20px',
    paddingTop: '20px',
    borderTop: '1px solid #dee2e6'
  },
  subTitle: {
    fontSize: '12px',
    fontWeight: 'bold',
    color: '#495057',
    marginBottom: '12px'
  },
  sourceRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '6px 0',
    fontSize: '12px',
    color: '#495057'
  },
  sourceValue: {
    fontWeight: 'bold',
    color: '#212529'
  }
};
