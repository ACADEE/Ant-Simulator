/**
 * Panneau d'affichage des défis
 */

import React from 'react';
import type { Challenge } from '../game/ChallengeSystem';
import { ChallengeStatus, ChallengeId } from '../game/ChallengeSystem';

interface ChallengePanelProps {
  challenges: Challenge[];
  currentChallenge: Challenge | null;
  onStartChallenge: (challengeId: ChallengeId) => void;
  onResetChallenge: (challengeId: ChallengeId) => void;
}

export const ChallengePanel: React.FC<ChallengePanelProps> = ({
  challenges,
  currentChallenge,
  onStartChallenge,
  onResetChallenge
}) => {
  return (
    <div style={styles.panel}>
      <h3 style={styles.title}>🎮 DÉFIS</h3>

      {challenges.map((challenge, index) => (
        <ChallengeCard
          key={challenge.id}
          challenge={challenge}
          onStart={() => onStartChallenge(challenge.id)}
          onReset={() => onResetChallenge(challenge.id)}
          index={index + 1}
        />
      ))}

      {currentChallenge && (
        <div style={styles.currentChallengeInfo}>
          <h4 style={styles.currentTitle}>
            {currentChallenge.icon} Défi en cours
          </h4>
          <div style={styles.progressBar}>
            <div
              style={{
                ...styles.progressFill,
                width: `${currentChallenge.progress}%`
              }}
            />
          </div>
          <p style={styles.progressText}>
            Progression: {Math.round(currentChallenge.progress)}%
          </p>
          <p style={styles.criteriaText}>
            {currentChallenge.completionCriteria.currentValue} /{' '}
            {currentChallenge.completionCriteria.target}
          </p>
        </div>
      )}
    </div>
  );
};

interface ChallengeCardProps {
  challenge: Challenge;
  onStart: () => void;
  onReset: () => void;
  index: number;
}

const ChallengeCard: React.FC<ChallengeCardProps> = ({
  challenge,
  onStart,
  onReset,
  index
}) => {
  const isLocked = challenge.status === ChallengeStatus.LOCKED;
  const isCompleted = challenge.status === ChallengeStatus.COMPLETED;
  const isInProgress = challenge.status === ChallengeStatus.IN_PROGRESS;

  return (
    <div
      style={{
        ...styles.card,
        opacity: isLocked ? 0.5 : 1,
        borderColor: isCompleted
          ? '#28a745'
          : isInProgress
          ? '#ffc107'
          : '#dee2e6'
      }}
    >
      {/* Numéro et icône */}
      <div style={styles.cardHeader}>
        <span style={styles.cardNumber}>{index}</span>
        <span style={styles.cardIcon}>{challenge.icon}</span>
        {isCompleted && <span style={styles.completedBadge}>✓</span>}
        {isLocked && <span style={styles.lockedBadge}>🔒</span>}
      </div>

      {/* Titre */}
      <h4 style={styles.cardTitle}>{challenge.title}</h4>

      {/* Description */}
      {!isLocked && (
        <>
          <p style={styles.cardDescription}>{challenge.description}</p>

          {/* Objectif */}
          <div style={styles.objectiveBox}>
            <strong>🎯 Objectif:</strong> {challenge.objective}
          </div>

          {/* But pédagogique */}
          <div style={styles.pedagogicalBox}>
            <strong>📚 But:</strong> {challenge.pedagogicalGoal}
          </div>

          {/* Boutons */}
          <div style={styles.buttonGroup}>
            {!isCompleted && !isInProgress && (
              <button
                onClick={onStart}
                style={styles.startButton}
                disabled={isLocked}
              >
                Démarrer
              </button>
            )}

            {isInProgress && (
              <button onClick={onReset} style={styles.resetButton}>
                Réinitialiser
              </button>
            )}

            {isCompleted && (
              <button onClick={onReset} style={styles.retryButton}>
                Rejouer
              </button>
            )}
          </div>
        </>
      )}

      {isLocked && (
        <p style={styles.lockedText}>
          Complétez le défi précédent pour débloquer
        </p>
      )}
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  panel: {
    backgroundColor: 'white',
    border: '2px solid #dee2e6',
    borderRadius: '8px',
    padding: '20px',
    maxHeight: '800px',
    overflowY: 'auto',
    width: '350px'
  },
  title: {
    fontSize: '16px',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    color: '#495057',
    marginBottom: '20px',
    textAlign: 'center',
    letterSpacing: '1px'
  },
  card: {
    border: '2px solid #dee2e6',
    borderRadius: '8px',
    padding: '15px',
    marginBottom: '15px',
    backgroundColor: '#f8f9fa',
    transition: 'all 0.3s'
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '10px'
  },
  cardNumber: {
    backgroundColor: '#007bff',
    color: 'white',
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    fontWeight: 'bold'
  },
  cardIcon: {
    fontSize: '24px'
  },
  completedBadge: {
    marginLeft: 'auto',
    backgroundColor: '#28a745',
    color: 'white',
    padding: '4px 8px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: 'bold'
  },
  lockedBadge: {
    marginLeft: 'auto',
    fontSize: '20px'
  },
  cardTitle: {
    fontSize: '14px',
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: '10px'
  },
  cardDescription: {
    fontSize: '12px',
    color: '#6c757d',
    marginBottom: '10px',
    lineHeight: '1.5'
  },
  objectiveBox: {
    backgroundColor: '#fff3cd',
    border: '1px solid #ffc107',
    borderRadius: '4px',
    padding: '8px',
    fontSize: '11px',
    marginBottom: '8px'
  },
  pedagogicalBox: {
    backgroundColor: '#d1ecf1',
    border: '1px solid #17a2b8',
    borderRadius: '4px',
    padding: '8px',
    fontSize: '11px',
    marginBottom: '12px'
  },
  buttonGroup: {
    display: 'flex',
    gap: '8px'
  },
  startButton: {
    flex: 1,
    padding: '8px 16px',
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    fontSize: '12px',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'background-color 0.2s'
  },
  resetButton: {
    flex: 1,
    padding: '8px 16px',
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    fontSize: '12px',
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  retryButton: {
    flex: 1,
    padding: '8px 16px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    fontSize: '12px',
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  lockedText: {
    fontSize: '11px',
    color: '#6c757d',
    fontStyle: 'italic',
    textAlign: 'center'
  },
  currentChallengeInfo: {
    backgroundColor: '#fff3cd',
    border: '2px solid #ffc107',
    borderRadius: '8px',
    padding: '15px',
    marginTop: '20px'
  },
  currentTitle: {
    fontSize: '14px',
    fontWeight: 'bold',
    color: '#856404',
    marginBottom: '10px'
  },
  progressBar: {
    width: '100%',
    height: '20px',
    backgroundColor: '#fff',
    borderRadius: '10px',
    overflow: 'hidden',
    border: '1px solid #ffc107',
    marginBottom: '8px'
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#28a745',
    transition: 'width 0.5s ease'
  },
  progressText: {
    fontSize: '12px',
    fontWeight: 'bold',
    color: '#856404',
    marginBottom: '4px'
  },
  criteriaText: {
    fontSize: '11px',
    color: '#856404'
  }
};
