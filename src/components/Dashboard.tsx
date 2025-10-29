/**
 * Dashboard avec graphiques analytiques temps réel
 */

import React from 'react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import type { GraphDataPoint } from '../simulation/types';

interface DashboardProps {
  missionData: GraphDataPoint[];
  foodData: GraphDataPoint[];
  informedData: GraphDataPoint[];
  distributionData: GraphDataPoint[];
  deliveryData: GraphDataPoint[];
}

export const Dashboard: React.FC<DashboardProps> = ({
  missionData,
  foodData,
  informedData,
  distributionData,
  deliveryData
}) => {
  return (
    <div style={styles.container}>
      <h3 style={styles.title}>📊 GRAPHIQUES ANALYTIQUES</h3>

      <div style={styles.grid}>
        {/* Graphique 1: Fourmis avec mission */}
        <GraphCard title="🎯 Fourmis avec mission (%)">
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={missionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
              <XAxis
                dataKey="time"
                type="number"
                domain={[0, 'dataMax']}
                label={{ value: 'Temps (s)', position: 'insideBottom', offset: -5 }}
                tick={{ fontSize: 11 }}
              />
              <YAxis
                domain={[0, 100]}
                label={{ value: '%', angle: -90, position: 'insideLeft' }}
                tick={{ fontSize: 11 }}
              />
              <Tooltip
                formatter={(value: number) => [`${value.toFixed(1)}%`, 'Avec mission']}
                labelFormatter={(label) => `Temps: ${label}s`}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#007bff"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </GraphCard>

        {/* Graphique 2: Nourriture collectée */}
        <GraphCard title="🍔 Nourriture collectée (cumul)">
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={foodData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
              <XAxis
                dataKey="time"
                type="number"
                domain={[0, 'dataMax']}
                label={{ value: 'Temps (s)', position: 'insideBottom', offset: -5 }}
                tick={{ fontSize: 11 }}
              />
              <YAxis
                label={{ value: 'Unités', angle: -90, position: 'insideLeft' }}
                tick={{ fontSize: 11 }}
              />
              <Tooltip
                formatter={(value: number) => [value, 'Collectée']}
                labelFormatter={(label) => `Temps: ${label}s`}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#28a745"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </GraphCard>

        {/* Graphique 3: Fourmis informées */}
        <GraphCard title="💡 Fourmis informées (nombre)">
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={informedData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
              <XAxis
                dataKey="time"
                type="number"
                domain={[0, 'dataMax']}
                label={{ value: 'Temps (s)', position: 'insideBottom', offset: -5 }}
                tick={{ fontSize: 11 }}
              />
              <YAxis
                label={{ value: 'Nombre', angle: -90, position: 'insideLeft' }}
                tick={{ fontSize: 11 }}
              />
              <Tooltip
                formatter={(value: number) => [value, 'Informées']}
                labelFormatter={(label) => `Temps: ${label}s`}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#fd7e14"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </GraphCard>

        {/* Graphique 4: Distribution des connaissances */}
        <GraphCard title="📊 Distribution des connaissances">
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={distributionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
              <XAxis
                dataKey="time"
                type="number"
                domain={[0, 'dataMax']}
                label={{ value: 'Temps (s)', position: 'insideBottom', offset: -5 }}
                tick={{ fontSize: 11 }}
              />
              <YAxis
                label={{ value: 'Nombre', angle: -90, position: 'insideLeft' }}
                tick={{ fontSize: 11 }}
              />
              <Tooltip labelFormatter={(label) => `Temps: ${label}s`} />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              <Area
                type="monotone"
                dataKey="experienced"
                stackId="1"
                stroke="#28a745"
                fill="#28a745"
                fillOpacity={0.6}
                isAnimationActive={false}
                name="Expérimentées"
              />
              <Area
                type="monotone"
                dataKey="informed"
                stackId="1"
                stroke="#007bff"
                fill="#007bff"
                fillOpacity={0.6}
                isAnimationActive={false}
                name="Informées"
              />
              <Area
                type="monotone"
                dataKey="none"
                stackId="1"
                stroke="#6c757d"
                fill="#6c757d"
                fillOpacity={0.6}
                isAnimationActive={false}
                name="Aucune"
              />
            </AreaChart>
          </ResponsiveContainer>
        </GraphCard>

        {/* Graphique 5: Activité de livraison */}
        <GraphCard title="📈 Activité de livraison (taux)">
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={deliveryData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
              <XAxis
                dataKey="time"
                type="number"
                domain={[0, 'dataMax']}
                label={{ value: 'Temps (s)', position: 'insideBottom', offset: -5 }}
                tick={{ fontSize: 11 }}
              />
              <YAxis
                label={{ value: 'Taux', angle: -90, position: 'insideLeft' }}
                tick={{ fontSize: 11 }}
              />
              <Tooltip
                formatter={(value: number) => [value.toFixed(1), 'Livraisons/s']}
                labelFormatter={(label) => `Temps: ${label}s`}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#6f42c1"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </GraphCard>
      </div>
    </div>
  );
};

interface GraphCardProps {
  title: string;
  children: React.ReactNode;
}

const GraphCard: React.FC<GraphCardProps> = ({ title, children }) => (
  <div style={styles.graphCard}>
    <h4 style={styles.graphTitle}>{title}</h4>
    <div style={styles.graphContent}>{children}</div>
  </div>
);

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    backgroundColor: 'white',
    border: '2px solid #dee2e6',
    borderRadius: '8px',
    padding: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    height: '100%',
    overflowY: 'auto'
  },
  title: {
    fontSize: '14px',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    color: '#495057',
    marginBottom: '12px',
    marginTop: 0,
    letterSpacing: '0.5px'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(5, 1fr)',
    gap: '12px'
  },
  graphCard: {
    backgroundColor: '#f8f9fa',
    border: '1px solid #dee2e6',
    borderRadius: '6px',
    padding: '10px'
  },
  graphTitle: {
    fontSize: '11px',
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: '8px',
    margin: 0
  },
  graphContent: {
    width: '100%',
    height: '160px'
  }
};
