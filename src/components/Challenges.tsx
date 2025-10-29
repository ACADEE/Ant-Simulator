/**
 * Composant de gestion des défis
 * Affiche les défis de manière séquentielle : un défi n'apparaît que
 * lorsque le précédent a été démarré et réussi
 */

import React from 'react';
import type { SimulationMetrics } from '../simulation/types';

// Types de défis
export interface Challenge {
  id: number;
  title: string;
  description: string;
  icon: string;
  condition: (metrics: SimulationMetrics, isRunning: boolean) => boolean;
  checkCompletion: (metrics: SimulationMetrics, isRunning: boolean) => boolean;
}

export interface ChallengeStatus {
  id: number;
  started: boolean;
  completed: boolean;
}

interface ChallengesProps {
  metrics: SimulationMetrics;
  isRunning: boolean;
  challengeStatuses: ChallengeStatus[];
  onChallengeUpdate: (statuses: ChallengeStatus[]) => void;
}

// Définition des défis
export const CHALLENGES: Challenge[] = [
  {
    id: 1,
    title: "Premier démarrage",
    description: "Démarrer la simulation pour la première fois",
    icon: "▶️",
    condition: (_metrics: SimulationMetrics, isRunning: boolean) => isRunning,
    checkCompletion: (_metrics: SimulationMetrics, isRunning: boolean) => isRunning
  },
  {
    id: 2,
    title: "Première livraison",
    description: "Collecter au moins 1 unité de nourriture",
    icon: "🍔",
    condition: (_metrics: SimulationMetrics, isRunning: boolean) => isRunning,
    checkCompletion: (metrics: SimulationMetrics, _isRunning: boolean) => metrics.totalFoodCollected >= 1
  },
  {
    id: 3,
    title: "Propagation initiale",
    description: "Atteindre 10 fourmis informées",
    icon: "💡",
    condition: (_metrics: SimulationMetrics, isRunning: boolean) => isRunning,
    checkCompletion: (metrics: SimulationMetrics, _isRunning: boolean) => metrics.informedAnts >= 10
  },
  {
    id: 4,
    title: "Essaim organisé",
    description: "Collecter 50 unités de nourriture",
    icon: "🎯",
    condition: (_metrics: SimulationMetrics, isRunning: boolean) => isRunning,
    checkCompletion: (metrics: SimulationMetrics, _isRunning: boolean) => metrics.totalFoodCollected >= 50
  },
  {
    id: 5,
    title: "Intelligence collective",
    description: "Avoir 50% des fourmis informées ou expérimentées",
    icon: "🧠",
    condition: (_metrics: SimulationMetrics, isRunning: boolean) => isRunning,
    checkCompletion: (metrics: SimulationMetrics, _isRunning: boolean) => {
      const totalInformed = metrics.informedAnts + metrics.experiencedAnts;
      const percentage = (totalInformed / metrics.activeAnts) * 100;
      return percentage >= 50;
    }
  },
  {
    id: 6,
    title: "Colonie efficace",
    description: "Collecter 200 unités de nourriture",
    icon: "🏆",
    condition: (_metrics: SimulationMetrics, isRunning: boolean) => isRunning,
    checkCompletion: (metrics: SimulationMetrics, _isRunning: boolean) => metrics.totalFoodCollected >= 200
  },
  {
    id: 7,
    title: "Réseau social actif",
    description: "Atteindre 1000 contacts par minute",
    icon: "🤝",
    condition: (_metrics: SimulationMetrics, isRunning: boolean) => isRunning,
    checkCompletion: (metrics: SimulationMetrics, _isRunning: boolean) => metrics.contactsPerMinute >= 1000
  },
  {
    id: 8,
    title: "Maître de l'essaim",
    description: "Collecter 500 unités de nourriture",
    icon: "👑",
    condition: (_metrics: SimulationMetrics, isRunning: boolean) => isRunning,
    checkCompletion: (metrics: SimulationMetrics, _isRunning: boolean) => metrics.totalFoodCollected >= 500
  }
];

export const Challenges: React.FC<ChallengesProps> = ({
  metrics,
  isRunning,
  challengeStatuses,
  onChallengeUpdate
}) => {
  // Vérifier et mettre à jour les statuts des défis
  React.useEffect(() => {
    let hasChanges = false;
    const updatedStatuses = challengeStatuses.map(status => {
      const challenge = CHALLENGES.find(c => c.id === status.id);
      if (!challenge) return status;

      // Si le défi n'a pas encore été démarré, vérifier la condition
      if (!status.started && challenge.condition(metrics, isRunning)) {
        hasChanges = true;
        return { ...status, started: true };
      }

      // Si le défi est démarré mais pas complété, vérifier l'achèvement
      if (status.started && !status.completed && challenge.checkCompletion(metrics, isRunning)) {
        hasChanges = true;
        return { ...status, completed: true };
      }

      return status;
    });

    if (hasChanges) {
      onChallengeUpdate(updatedStatuses);
    }
  }, [metrics, isRunning, challengeStatuses, onChallengeUpdate]);

  // Déterminer quels défis doivent être affichés
  const getVisibleChallenges = () => {
    const visible: Challenge[] = [];

    for (let i = 0; i < CHALLENGES.length; i++) {
      const challenge = CHALLENGES[i];

      // Le premier défi est toujours visible
      if (i === 0) {
        visible.push(challenge);
        continue;
      }

      // Les défis suivants ne sont visibles que si le précédent a été démarré ET complété
      const previousStatus = challengeStatuses[i - 1];
      if (previousStatus.started && previousStatus.completed) {
        visible.push(challenge);
      } else {
        // Dès qu'un défi précédent n'est pas complété, on arrête d'afficher les suivants
        break;
      }
    }

    return visible;
  };

  const visibleChallenges = getVisibleChallenges();

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>🎮 DÉFIS</h3>

      <div style={styles.challengesList}>
        {visibleChallenges.map((challenge) => {
          const status = challengeStatuses[challenge.id - 1];
          return (
            <ChallengeCard
              key={challenge.id}
              challenge={challenge}
              status={status}
            />
          );
        })}
      </div>

      {visibleChallenges.length < CHALLENGES.length && (
        <div style={styles.lockedHint}>
          🔒 Complétez les défis pour débloquer les suivants
        </div>
      )}
    </div>
  );
};

interface ChallengeCardProps {
  challenge: Challenge;
  status: ChallengeStatus;
}

const ChallengeCard: React.FC<ChallengeCardProps> = ({ challenge, status }) => {
  const getStatusColor = () => {
    if (status.completed) return '#28a745'; // Vert
    if (status.started) return '#ffc107'; // Jaune
    return '#6c757d'; // Gris
  };

  const getStatusText = () => {
    if (status.completed) return '✅ Terminé';
    if (status.started) return '⏳ En cours';
    return '🔓 Disponible';
  };

  return (
    <div
      style={{
        ...styles.challengeCard,
        borderLeft: `4px solid ${getStatusColor()}`,
        opacity: status.completed ? 0.7 : 1
      }}
    >
      <div style={styles.challengeHeader}>
        <span style={styles.challengeIcon}>{challenge.icon}</span>
        <div style={styles.challengeInfo}>
          <div style={styles.challengeTitle}>{challenge.title}</div>
          <div style={styles.challengeDescription}>{challenge.description}</div>
        </div>
      </div>
      <div
        style={{
          ...styles.challengeStatus,
          color: getStatusColor()
        }}
      >
        {getStatusText()}
      </div>
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    width: '300px',
    backgroundColor: 'white',
    border: '2px solid #dee2e6',
    borderRadius: '8px',
    padding: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    marginTop: '20px'
  },
  title: {
    fontSize: '14px',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    color: '#495057',
    marginBottom: '16px',
    letterSpacing: '0.5px'
  },
  challengesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  challengeCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: '6px',
    padding: '12px',
    transition: 'all 0.3s ease',
    cursor: 'default'
  },
  challengeHeader: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '10px',
    marginBottom: '8px'
  },
  challengeIcon: {
    fontSize: '24px',
    minWidth: '30px',
    textAlign: 'center'
  },
  challengeInfo: {
    flex: 1
  },
  challengeTitle: {
    fontSize: '13px',
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: '4px'
  },
  challengeDescription: {
    fontSize: '11px',
    color: '#6c757d',
    lineHeight: '1.4'
  },
  challengeStatus: {
    fontSize: '11px',
    fontWeight: 'bold',
    textAlign: 'right',
    marginTop: '4px'
  },
  lockedHint: {
    marginTop: '16px',
    padding: '10px',
    backgroundColor: '#fff3cd',
    border: '1px solid #ffc107',
    borderRadius: '4px',
    fontSize: '11px',
    color: '#856404',
    textAlign: 'center'
  }
};
