/**
 * Panneau de contrôle de la simulation
 */

import React from 'react';
import type { SimulationParams } from '../simulation/types';
import { SIMULATION_CONSTANTS } from '../simulation/types';
import type { InteractionMode } from './CanvasStage';

interface ControlPanelProps {
  params: SimulationParams;
  isRunning: boolean;
  isPaused: boolean;
  interactionMode: InteractionMode;
  obstacleSize: number;
  hasFireObstacles: boolean;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onParamsChange: (params: Partial<SimulationParams>) => void;
  onSetInteractionMode: (mode: InteractionMode) => void;
  onObstacleSizeChange: (size: number) => void;
  onClearFire: () => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  params,
  isRunning,
  isPaused,
  interactionMode,
  obstacleSize,
  hasFireObstacles,
  onStart,
  onPause,
  onReset,
  onParamsChange,
  onSetInteractionMode,
  onObstacleSizeChange,
  onClearFire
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

      {/* Section Modes d'Interaction */}
      <Section title="🎮 MODES D'INTERACTION">
        <div style={styles.modeGrid}>
          <ModeButton
            active={interactionMode === 'add_obstacle'}
            onClick={() => onSetInteractionMode(interactionMode === 'add_obstacle' ? 'none' : 'add_obstacle')}
            icon="🚧"
            label="Ajouter Obstacle"
          />
          <ModeButton
            active={interactionMode === 'remove_obstacle'}
            onClick={() => onSetInteractionMode(interactionMode === 'remove_obstacle' ? 'none' : 'remove_obstacle')}
            icon="🗑️"
            label="Supprimer Obstacle"
          />
          <ModeButton
            active={interactionMode === 'move_food'}
            onClick={() => onSetInteractionMode(interactionMode === 'move_food' ? 'none' : 'move_food')}
            icon="🍔"
            label="Déplacer Nourriture"
          />
          <ModeButton
            active={interactionMode === 'add_fire'}
            onClick={() => onSetInteractionMode(interactionMode === 'add_fire' ? 'none' : 'add_fire')}
            icon="🔥"
            label="Défi Feu"
          />
        </div>

        {/* Infos contextuelles */}
        {interactionMode === 'add_obstacle' && (
          <InfoBox>
            💡 Cliquez pour placer un obstacle. Clic droit pour annuler.
          </InfoBox>
        )}
        {interactionMode === 'remove_obstacle' && (
          <InfoBox>
            💡 Cliquez sur un obstacle pour le supprimer.
          </InfoBox>
        )}
        {interactionMode === 'move_food' && (
          <InfoBox>
            💡 Glissez-déposez les zones de nourriture. Les fourmis suivront les phéromones vers l'ancienne position pendant ~10s.
          </InfoBox>
        )}
        {interactionMode === 'add_fire' && (
          <InfoBox>
            💡 Cliquez pour placer du feu (Défi 4). Les fourmis devront le contourner.
          </InfoBox>
        )}

        {/* Taille pour obstacles et feu */}
        {(interactionMode === 'add_obstacle' || interactionMode === 'add_fire') && (
          <>
            <Slider
              label={`Taille: ${obstacleSize}px`}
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
                  backgroundColor: interactionMode === 'add_fire' ? '#ff4500' : '#6c757d',
                  border: `2px solid ${interactionMode === 'add_fire' ? '#ff0000' : '#495057'}`,
                  margin: '0 auto',
                  opacity: 0.5
                }}
              />
              <p style={styles.previewLabel}>Aperçu</p>
            </div>
          </>
        )}

        {/* Bouton pour supprimer le feu */}
        {hasFireObstacles && (
          <Button onClick={onClearFire} variant="danger" fullWidth>
            🧯 Éteindre le feu
          </Button>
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

interface ModeButtonProps {
  active: boolean;
  onClick: () => void;
  icon: string;
  label: string;
}

const ModeButton: React.FC<ModeButtonProps> = ({ active, onClick, icon, label }) => (
  <button
    onClick={onClick}
    style={{
      ...styles.modeButton,
      ...(active ? styles.modeButtonActive : {}),
    }}
  >
    <div style={styles.modeIcon}>{icon}</div>
    <div style={styles.modeLabel}>{label}</div>
  </button>
);

// Styles

const styles: { [key: string]: React.CSSProperties } = {
  panel: {
    width: '320px',
    backgroundColor: 'white',
    border: '2px solid #dee2e6',
    borderRadius: '8px',
    padding: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    maxHeight: '85vh',
    overflowY: 'auto'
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
    marginTop: '8px',
    margin: '8px 0 0 0'
  },
  modeGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '8px',
    marginBottom: '12px'
  },
  modeButton: {
    padding: '12px 8px',
    border: '2px solid #dee2e6',
    borderRadius: '8px',
    backgroundColor: 'white',
    cursor: 'pointer',
    transition: 'all 0.2s',
    textAlign: 'center',
    fontSize: '11px',
    fontWeight: 500,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '4px'
  },
  modeButtonActive: {
    backgroundColor: '#007bff',
    borderColor: '#0056b3',
    color: 'white',
    transform: 'scale(1.05)',
    boxShadow: '0 2px 8px rgba(0, 123, 255, 0.3)'
  },
  modeIcon: {
    fontSize: '20px',
    lineHeight: 1
  },
  modeLabel: {
    fontSize: '10px',
    lineHeight: 1.2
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
