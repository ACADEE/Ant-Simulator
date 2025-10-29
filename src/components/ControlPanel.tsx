/**
 * Panneau de contrôle de la simulation
 */

import React from 'react';
import type { SimulationParams } from '../simulation/types';
import { SIMULATION_CONSTANTS } from '../simulation/types';

interface ControlPanelProps {
  params: SimulationParams;
  isRunning: boolean;
  isPaused: boolean;
  obstacleMode: boolean;
  obstacleSize: number;
  activityMode: boolean;
  eraseRadius: number;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onParamsChange: (params: Partial<SimulationParams>) => void;
  onToggleObstacleMode: () => void;
  onObstacleSizeChange: (size: number) => void;
  onToggleActivityMode: () => void;
  onEraseRadiusChange: (radius: number) => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  params,
  isRunning,
  isPaused,
  obstacleMode,
  obstacleSize,
  activityMode,
  eraseRadius,
  onStart,
  onPause,
  onReset,
  onParamsChange,
  onToggleObstacleMode,
  onObstacleSizeChange,
  onToggleActivityMode,
  onEraseRadiusChange
}) => {
  return (
    <div style={styles.panel}>
      {/* Section Contrôles */}
      <Section title="⚙️ CONTRÔLES">
        <div style={styles.buttonGroup}>
          <Button
            onClick={onStart}
            disabled={isRunning && !isPaused}
            variant="primary"
          >
            {isRunning && !isPaused ? '▶ En cours' : '▶ Démarrer'}
          </Button>
          <Button
            onClick={onPause}
            disabled={!isRunning}
            variant="secondary"
          >
            {isPaused ? '▶ Reprendre' : '⏸ Pause'}
          </Button>
        </div>
        <Button onClick={onReset} variant="danger" fullWidth>
          🔄 Réinitialiser
        </Button>
      </Section>

      {/* Section Obstacles et Activité */}
      <Section title="🚧 OBSTACLES & ACTIVITÉ">
        <Button
          onClick={onToggleObstacleMode}
          variant={obstacleMode ? 'danger' : 'success'}
          fullWidth
          style={obstacleMode ? { animation: 'pulse 1.5s infinite' } : undefined}
        >
          {obstacleMode ? '✅ Mode Obstacle ACTIVÉ' : '➕ Activer Mode Obstacle'}
        </Button>

        {obstacleMode && (
          <>
            <InfoBox>
              💡 Cliquez sur le canvas pour placer un obstacle
            </InfoBox>

            <Slider
              label={`Taille de l'obstacle: ${obstacleSize}px`}
              min={15}
              max={80}
              value={obstacleSize}
              onChange={onObstacleSizeChange}
            />

            <div style={styles.preview}>
              <div
                style={{
                  width: obstacleSize,
                  height: obstacleSize,
                  borderRadius: '50%',
                  backgroundColor: '#6c757d',
                  border: '2px solid #495057',
                  margin: '0 auto',
                  opacity: 0.5
                }}
              />
              <p style={styles.previewLabel}>Aperçu (50%)</p>
            </div>
          </>
        )}

        <Button
          onClick={onToggleActivityMode}
          variant={activityMode ? 'danger' : 'primary'}
          fullWidth
          style={activityMode ? { animation: 'pulse 1.5s infinite', marginTop: '8px' } : { marginTop: '8px' }}
        >
          {activityMode ? '✅ Mode Activité ACTIVÉ' : '🧹 Activer Mode Activité'}
        </Button>

        {activityMode && (
          <>
            <InfoBox>
              💡 Déplacez la souris sur le canvas pour effacer les phéromones (Défi 2)
            </InfoBox>

            <Slider
              label={`Rayon d'effacement: ${eraseRadius}px`}
              min={20}
              max={100}
              value={eraseRadius}
              onChange={onEraseRadiusChange}
            />

            <div style={styles.preview}>
              <div
                style={{
                  width: eraseRadius,
                  height: eraseRadius,
                  borderRadius: '50%',
                  backgroundColor: '#007bff',
                  border: '2px solid #0056b3',
                  margin: '0 auto',
                  opacity: 0.3
                }}
              />
              <p style={styles.previewLabel}>Aperçu (30%)</p>
            </div>
          </>
        )}
      </Section>

      {/* Section Paramètres */}
      <Section title="📊 PARAMÈTRES">
        <Slider
          label={`Nombre de fourmis: ${params.numAnts}`}
          min={SIMULATION_CONSTANTS.MIN_ANTS}
          max={SIMULATION_CONSTANTS.MAX_ANTS}
          value={params.numAnts}
          onChange={(value) => onParamsChange({ numAnts: value })}
        />

        <Slider
          label={`Vitesse: ${params.speed.toFixed(1)}x`}
          min={SIMULATION_CONSTANTS.MIN_SPEED}
          max={SIMULATION_CONSTANTS.MAX_SPEED}
          step={0.1}
          value={params.speed}
          onChange={(value) => onParamsChange({ speed: value })}
        />

        <Slider
          label={`Portée de contact: ${params.contactRadius}px`}
          min={SIMULATION_CONSTANTS.MIN_CONTACT_RADIUS}
          max={SIMULATION_CONSTANTS.MAX_CONTACT_RADIUS}
          value={params.contactRadius}
          onChange={(value) => onParamsChange({ contactRadius: value })}
        />

        <Slider
          label={`Probabilité d'adoption: ${Math.round(params.adoptionProbability * 100)}%`}
          min={SIMULATION_CONSTANTS.MIN_ADOPTION_PROB}
          max={SIMULATION_CONSTANTS.MAX_ADOPTION_PROB}
          step={0.01}
          value={params.adoptionProbability}
          onChange={(value) => onParamsChange({ adoptionProbability: value })}
        />

        <Slider
          label={`Rayon des sources: ${params.sourceRadius}px`}
          min={SIMULATION_CONSTANTS.MIN_SOURCE_RADIUS}
          max={SIMULATION_CONSTANTS.MAX_SOURCE_RADIUS}
          value={params.sourceRadius}
          onChange={(value) => onParamsChange({ sourceRadius: value })}
        />

        <div style={styles.inputGroup}>
          <label style={styles.label}>Seed: {params.seed}</label>
          <input
            type="number"
            value={params.seed}
            onChange={(e) => onParamsChange({ seed: parseInt(e.target.value) || Date.now() })}
            style={styles.input}
          />
        </div>
      </Section>
    </div>
  );
};

// Composants utilitaires

interface SectionProps {
  title: string;
  children: React.ReactNode;
}

const Section: React.FC<SectionProps> = ({ title, children }) => (
  <div style={styles.section}>
    <h3 style={styles.sectionTitle}>{title}</h3>
    <div style={styles.sectionContent}>{children}</div>
  </div>
);

interface ButtonProps {
  onClick: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger' | 'success';
  fullWidth?: boolean;
  children: React.ReactNode;
  style?: React.CSSProperties;
}

const Button: React.FC<ButtonProps> = ({
  onClick,
  disabled = false,
  variant = 'primary',
  fullWidth = false,
  children,
  style
}) => {
  const variantStyles = {
    primary: { backgroundColor: '#007bff', color: 'white' },
    secondary: { backgroundColor: '#6c757d', color: 'white' },
    danger: { backgroundColor: '#dc3545', color: 'white' },
    success: { backgroundColor: '#28a745', color: 'white' }
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        ...styles.button,
        ...variantStyles[variant],
        ...(fullWidth ? { width: '100%' } : {}),
        ...(disabled ? { opacity: 0.5, cursor: 'not-allowed' } : {}),
        ...style
      }}
    >
      {children}
    </button>
  );
};

interface SliderProps {
  label: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
}

const Slider: React.FC<SliderProps> = ({ label, min, max, step = 1, value, onChange }) => (
  <div style={styles.sliderGroup}>
    <label style={styles.label}>{label}</label>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      style={styles.slider}
    />
  </div>
);

const InfoBox: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={styles.infoBox}>{children}</div>
);

// Styles

const styles: { [key: string]: React.CSSProperties } = {
  panel: {
    backgroundColor: 'white',
    border: '2px solid #dee2e6',
    borderRadius: '8px',
    padding: '16px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    height: 'fit-content'
  },
  section: {
    marginBottom: '20px',
    paddingBottom: '20px',
    borderBottom: '1px solid #dee2e6'
  },
  sectionTitle: {
    fontSize: '14px',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    color: '#495057',
    marginBottom: '16px',
    letterSpacing: '0.5px'
  },
  sectionContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  buttonGroup: {
    display: 'flex',
    gap: '8px'
  },
  button: {
    padding: '10px 16px',
    border: 'none',
    borderRadius: '6px',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s',
    flex: 1
  },
  sliderGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  label: {
    fontSize: '13px',
    color: '#495057',
    fontWeight: 500
  },
  slider: {
    width: '100%',
    height: '4px',
    borderRadius: '2px',
    outline: 'none',
    cursor: 'pointer'
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  input: {
    padding: '8px 12px',
    border: '1px solid #dee2e6',
    borderRadius: '4px',
    fontSize: '13px',
    fontFamily: 'monospace'
  },
  infoBox: {
    backgroundColor: '#fff3cd',
    border: '1px solid #ffc107',
    borderRadius: '4px',
    padding: '12px',
    fontSize: '12px',
    color: '#856404'
  },
  preview: {
    textAlign: 'center',
    padding: '12px'
  },
  previewLabel: {
    fontSize: '11px',
    color: '#6c757d',
    marginTop: '8px'
  }
};

// Animation CSS pour le bouton pulsant
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes pulse {
    0%, 100% {
      opacity: 1;
    }
    50% {
      opacity: 0.7;
    }
  }
`;
document.head.appendChild(styleSheet);
