/**
 * Panneau des défis et objectifs
 */

import React from 'react';

export const ChallengesPanel: React.FC = () => {
  return (
    <div style={styles.panel}>
      <h3 style={styles.title}>🎯 DÉFIS</h3>

      <div style={styles.challengesList}>
        <Challenge
          number={1}
          title="Observation des phéromones"
          description="Observez les traces bleues laissées par les fourmis qui transportent de la nourriture vers le nid."
          status="active"
        />

        <Challenge
          number={2}
          title="Effacer les pistes"
          description="Activez le mode Activité et déplacez votre souris sur le canvas pour effacer les phéromones et perturber les fourmis."
          status="active"
        />

        <Challenge
          number={3}
          title="Créer un labyrinthe"
          description="Utilisez le mode Obstacle pour créer un labyrinthe et observez comment les fourmis le contournent intelligemment."
          status="active"
        />

        <Challenge
          number={4}
          title="Optimisation"
          description="Variez les paramètres (nombre de fourmis, vitesse, rayon de contact) pour optimiser la collecte de nourriture."
          status="locked"
        />

        <Challenge
          number={5}
          title="Propagation de l'information"
          description="Observez le graphique de propagation et essayez d'atteindre 100% de fourmis informées le plus rapidement possible."
          status="locked"
        />
      </div>

      <div style={styles.tips}>
        <h4 style={styles.tipsTitle}>💡 CONSEILS</h4>
        <ul style={styles.tipsList}>
          <li>Les phéromones s'évaporent avec le temps</li>
          <li>Les fourmis choisissent le meilleur côté pour contourner les obstacles</li>
          <li>Le mode Activité permet de tester la résilience de la colonie</li>
          <li>Ajustez le seed pour obtenir des configurations différentes</li>
        </ul>
      </div>
    </div>
  );
};

interface ChallengeProps {
  number: number;
  title: string;
  description: string;
  status: 'active' | 'completed' | 'locked';
}

const Challenge: React.FC<ChallengeProps> = ({ number, title, description, status }) => {
  const getStatusIcon = () => {
    switch (status) {
      case 'completed':
        return '✅';
      case 'locked':
        return '🔒';
      default:
        return '🎯';
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'completed':
        return '#28a745';
      case 'locked':
        return '#6c757d';
      default:
        return '#007bff';
    }
  };

  return (
    <div style={{ ...styles.challenge, borderColor: getStatusColor() }}>
      <div style={styles.challengeHeader}>
        <span style={styles.challengeNumber}>{getStatusIcon()} Défi {number}</span>
      </div>
      <h4 style={styles.challengeTitle}>{title}</h4>
      <p style={styles.challengeDescription}>{description}</p>
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  panel: {
    width: '280px',
    backgroundColor: 'white',
    border: '2px solid #dee2e6',
    borderRadius: '8px',
    padding: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    height: '100%',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column'
  },
  title: {
    fontSize: '16px',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    color: '#495057',
    marginBottom: '16px',
    letterSpacing: '0.5px',
    marginTop: 0
  },
  challengesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    flex: 1
  },
  challenge: {
    backgroundColor: '#f8f9fa',
    border: '2px solid',
    borderRadius: '8px',
    padding: '12px'
  },
  challengeHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px'
  },
  challengeNumber: {
    fontSize: '12px',
    fontWeight: 'bold',
    color: '#6c757d'
  },
  challengeTitle: {
    fontSize: '14px',
    fontWeight: 'bold',
    color: '#212529',
    margin: '0 0 8px 0'
  },
  challengeDescription: {
    fontSize: '12px',
    color: '#495057',
    lineHeight: '1.5',
    margin: 0
  },
  tips: {
    marginTop: '20px',
    paddingTop: '20px',
    borderTop: '1px solid #dee2e6'
  },
  tipsTitle: {
    fontSize: '13px',
    fontWeight: 'bold',
    color: '#495057',
    marginBottom: '12px',
    marginTop: 0
  },
  tipsList: {
    fontSize: '12px',
    color: '#6c757d',
    paddingLeft: '20px',
    margin: 0,
    lineHeight: '1.8'
  }
};
