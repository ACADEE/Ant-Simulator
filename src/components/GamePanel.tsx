/**
 * Panneau de gamification avec mini-jeux
 */

import React from 'react';
import type { GameChallenge, SimulationState } from '../simulation/types';
import { GameStatus } from '../simulation/types';

interface GamePanelProps {
  challenges: GameChallenge[];
  activeChallenge: number | null;
  onActivateChallenge: (id: number) => void;
  onCompleteChallenge: (id: number) => void;
  simulationState?: SimulationState;
}

export const GamePanel: React.FC<GamePanelProps> = ({
  challenges,
  activeChallenge,
  onActivateChallenge,
  onCompleteChallenge
}) => {
  return (
    <div style={styles.container}>
      <h3 style={styles.title}>🎮 CHALLENGES PÉDAGOGIQUES</h3>
      <p style={styles.subtitle}>
        Complétez les défis pour comprendre l'intelligence en essaim
      </p>

      <div style={styles.challengeList}>
        {challenges.map((challenge) => (
          <ChallengeCard
            key={challenge.id}
            challenge={challenge}
            isActive={activeChallenge === challenge.id}
            onActivate={() => onActivateChallenge(challenge.id)}
            onComplete={() => onCompleteChallenge(challenge.id)}
          />
        ))}
      </div>
    </div>
  );
};

interface ChallengeCardProps {
  challenge: GameChallenge;
  isActive: boolean;
  onActivate: () => void;
  onComplete: () => void;
}

const ChallengeCard: React.FC<ChallengeCardProps> = ({
  challenge,
  onActivate,
  onComplete
}) => {
  const getStatusStyle = () => {
    switch (challenge.status) {
      case GameStatus.LOCKED:
        return styles.cardLocked;
      case GameStatus.UNLOCKED:
        return styles.cardUnlocked;
      case GameStatus.ACTIVE:
        return styles.cardActive;
      case GameStatus.COMPLETED:
        return styles.cardCompleted;
      default:
        return {};
    }
  };

  const getStatusIcon = () => {
    switch (challenge.status) {
      case GameStatus.LOCKED:
        return '🔒';
      case GameStatus.UNLOCKED:
        return '▶️';
      case GameStatus.ACTIVE:
        return '⚡';
      case GameStatus.COMPLETED:
        return '✅';
      default:
        return '';
    }
  };

  const canActivate = challenge.status === GameStatus.UNLOCKED;
  const canComplete = challenge.status === GameStatus.ACTIVE;

  return (
    <div style={{ ...styles.card, ...getStatusStyle() }}>
      <div style={styles.cardHeader}>
        <span style={styles.cardIcon}>{challenge.icon}</span>
        <div style={styles.cardTitleContainer}>
          <h4 style={styles.cardTitle}>{challenge.name}</h4>
          <span style={styles.statusBadge}>{getStatusIcon()}</span>
        </div>
      </div>

      <p style={styles.cardDescription}>{challenge.description}</p>
      <p style={styles.cardObjective}>
        <strong>🎯 Objectif:</strong> {challenge.objective}
      </p>

      <div style={styles.cardActions}>
        {canActivate && (
          <button style={styles.buttonStart} onClick={onActivate}>
            Démarrer le défi
          </button>
        )}
        {canComplete && (
          <button style={styles.buttonComplete} onClick={onComplete}>
            Valider et continuer
          </button>
        )}
        {challenge.status === GameStatus.COMPLETED && (
          <span style={styles.completedText}>Défi complété !</span>
        )}
        {challenge.status === GameStatus.LOCKED && (
          <span style={styles.lockedText}>
            Complétez le défi précédent pour débloquer
          </span>
        )}
      </div>
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    backgroundColor: 'white',
    border: '2px solid #dee2e6',
    borderRadius: '8px',
    padding: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    marginBottom: '20px'
  },
  title: {
    fontSize: '16px',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    color: '#495057',
    marginBottom: '8px',
    letterSpacing: '0.5px'
  },
  subtitle: {
    fontSize: '13px',
    color: '#6c757d',
    marginBottom: '20px',
    fontStyle: 'italic'
  },
  challengeList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  card: {
    border: '2px solid #dee2e6',
    borderRadius: '6px',
    padding: '16px',
    backgroundColor: '#f8f9fa',
    transition: 'all 0.3s ease'
  },
  cardLocked: {
    opacity: 0.5,
    borderColor: '#adb5bd'
  },
  cardUnlocked: {
    borderColor: '#007bff',
    backgroundColor: '#e7f3ff'
  },
  cardActive: {
    borderColor: '#ffc107',
    backgroundColor: '#fff9e6',
    boxShadow: '0 0 12px rgba(255, 193, 7, 0.3)'
  },
  cardCompleted: {
    borderColor: '#28a745',
    backgroundColor: '#e8f5e9'
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: '12px',
    gap: '8px'
  },
  cardIcon: {
    fontSize: '24px'
  },
  cardTitleContainer: {
    flex: 1,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  cardTitle: {
    fontSize: '14px',
    fontWeight: 'bold',
    color: '#212529',
    margin: 0
  },
  statusBadge: {
    fontSize: '16px'
  },
  cardDescription: {
    fontSize: '12px',
    color: '#495057',
    marginBottom: '8px',
    lineHeight: '1.5'
  },
  cardObjective: {
    fontSize: '11px',
    color: '#6c757d',
    marginBottom: '12px',
    padding: '8px',
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderRadius: '4px',
    borderLeft: '3px solid #007bff'
  },
  cardActions: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center'
  },
  buttonStart: {
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    padding: '8px 16px',
    fontSize: '12px',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'background-color 0.2s'
  },
  buttonComplete: {
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    padding: '8px 16px',
    fontSize: '12px',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'background-color 0.2s'
  },
  completedText: {
    fontSize: '12px',
    color: '#28a745',
    fontWeight: 'bold'
  },
  lockedText: {
    fontSize: '11px',
    color: '#6c757d',
    fontStyle: 'italic'
  }
};
