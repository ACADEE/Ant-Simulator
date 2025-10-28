/**
 * Panneau du mode idle/incremental
 */

import React from 'react';
import type { IdleState, Resource, Upgrade } from '../game/IdleSystem';
import { ResourceType, UpgradeType, EvolutionStage } from '../game/IdleSystem';

interface IdlePanelProps {
  idleState: IdleState;
  onBuyUpgrade: (upgradeType: UpgradeType) => void;
  onClick: () => void;
}

export const IdlePanel: React.FC<IdlePanelProps> = ({
  idleState,
  onBuyUpgrade,
  onClick
}) => {
  const { resources, upgrades, stage, clickPower } = idleState;

  // Obtenir les ressources débloquées
  const unlockedResources = Array.from(resources.values()).filter(r => r.unlocked);

  // Obtenir les upgrades débloqués
  const unlockedUpgrades = Array.from(upgrades.values()).filter(u => u.unlocked);

  return (
    <div style={styles.panel}>
      <h3 style={styles.title}>
        🌌 ESSAIM - Mode Évolution
      </h3>

      {/* Stage actuel */}
      <div style={styles.stageBox}>
        <strong>Stade:</strong> {getStageLabel(stage)}
      </div>

      {/* Zone de clic */}
      <div style={styles.clickArea} onClick={onClick}>
        <div style={styles.clickButton}>
          🐜
          <br />
          <span style={styles.clickText}>CLIQUEZ!</span>
          <br />
          <span style={styles.clickPower}>+{clickPower} nourriture</span>
        </div>
      </div>

      {/* Ressources */}
      <div style={styles.section}>
        <h4 style={styles.sectionTitle}>📊 Ressources</h4>
        {unlockedResources.map(resource => (
          <ResourceDisplay key={resource.type} resource={resource} />
        ))}
      </div>

      {/* Upgrades */}
      <div style={styles.section}>
        <h4 style={styles.sectionTitle}>⚙️ Améliorations</h4>
        <div style={styles.upgradeGrid}>
          {unlockedUpgrades.map(upgrade => (
            <UpgradeCard
              key={upgrade.type}
              upgrade={upgrade}
              resources={resources}
              onBuy={() => onBuyUpgrade(upgrade.type)}
            />
          ))}
        </div>
      </div>

      {/* Message narratif */}
      <NarrativeMessage stage={stage} narrativeIndex={idleState.narrativeIndex} />
    </div>
  );
};

interface ResourceDisplayProps {
  resource: Resource;
}

const ResourceDisplay: React.FC<ResourceDisplayProps> = ({ resource }) => {
  return (
    <div style={styles.resourceRow}>
      <div style={styles.resourceIcon}>{getResourceIcon(resource.type)}</div>
      <div style={styles.resourceInfo}>
        <div style={styles.resourceName}>{getResourceLabel(resource.type)}</div>
        <div style={styles.resourceAmount}>
          {formatNumber(resource.amount)}
          {resource.perSecond > 0 && (
            <span style={styles.perSecond}> (+{formatNumber(resource.perSecond)}/s)</span>
          )}
        </div>
      </div>
    </div>
  );
};

interface UpgradeCardProps {
  upgrade: Upgrade;
  resources: Map<ResourceType, Resource>;
  onBuy: () => void;
}

const UpgradeCard: React.FC<UpgradeCardProps> = ({ upgrade, resources, onBuy }) => {
  const canAfford = Array.from(upgrade.cost.entries()).every(([type, cost]) => {
    const resource = resources.get(type);
    return resource && resource.amount >= cost;
  });

  const isMaxLevel = upgrade.level >= upgrade.maxLevel;

  return (
    <div style={styles.upgradeCard}>
      <div style={styles.upgradeName}>
        {upgrade.name}
        <span style={styles.upgradeLevel}>
          Lv.{upgrade.level}/{upgrade.maxLevel}
        </span>
      </div>
      <div style={styles.upgradeDescription}>{upgrade.description}</div>
      <div style={styles.upgradeEffect}>{upgrade.effect}</div>

      {!isMaxLevel && (
        <>
          <div style={styles.upgradeCost}>
            {Array.from(upgrade.cost.entries()).map(([type, cost]) => (
              <span key={type} style={styles.costItem}>
                {getResourceIcon(type)} {formatNumber(cost)}
              </span>
            ))}
          </div>

          <button
            onClick={onBuy}
            disabled={!canAfford}
            style={{
              ...styles.buyButton,
              backgroundColor: canAfford ? '#28a745' : '#6c757d',
              cursor: canAfford ? 'pointer' : 'not-allowed'
            }}
          >
            Acheter
          </button>
        </>
      )}

      {isMaxLevel && (
        <div style={styles.maxLevel}>MAX</div>
      )}
    </div>
  );
};

interface NarrativeMessageProps {
  stage: EvolutionStage;
  narrativeIndex: number;
}

const NarrativeMessage: React.FC<NarrativeMessageProps> = ({ narrativeIndex }) => {
  const messages = [
    "Votre essaim est né. Guidez-le vers la prospérité...",
    "L'énergie computationnelle émerge. Les fourmis commencent à calculer.",
    "La mémoire collective apparaît. Votre essaim se souvient.",
    "L'intelligence artificielle s'éveille. Les algorithmes prennent vie.",
    "La conscience émerge. L'essaim... pense.",
    "L'éveil est proche. Peut-être êtes-vous aussi une fourmi dans une simulation plus vaste..."
  ];

  const message = messages[Math.min(narrativeIndex, messages.length - 1)];

  return (
    <div style={styles.narrativeBox}>
      <p style={styles.narrativeText}>"{message}"</p>
    </div>
  );
};

// Fonctions utilitaires

function getStageLabel(stage: EvolutionStage): string {
  const labels = {
    [EvolutionStage.BIOLOGICAL]: '🐜 Biologique',
    [EvolutionStage.ORGANIZED]: '🏗️ Organisé',
    [EvolutionStage.INTELLIGENT]: '🧠 Intelligent',
    [EvolutionStage.CONSCIOUS]: '💭 Conscient',
    [EvolutionStage.COSMIC]: '🌌 Cosmique'
  };
  return labels[stage];
}

function getResourceIcon(type: ResourceType): string {
  const icons = {
    [ResourceType.FOOD]: '🍎',
    [ResourceType.ENERGY]: '⚡',
    [ResourceType.PHEROMONES]: '💨',
    [ResourceType.DATA]: '💾',
    [ResourceType.IDEAS]: '💡',
    [ResourceType.QUANTUM_ENERGY]: '🌟'
  };
  return icons[type];
}

function getResourceLabel(type: ResourceType): string {
  const labels = {
    [ResourceType.FOOD]: 'Nourriture',
    [ResourceType.ENERGY]: 'Énergie',
    [ResourceType.PHEROMONES]: 'Phéromones',
    [ResourceType.DATA]: 'Données',
    [ResourceType.IDEAS]: 'Idées',
    [ResourceType.QUANTUM_ENERGY]: 'Énergie Quantique'
  };
  return labels[type];
}

function formatNumber(num: number): string {
  if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
  if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
  if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K';
  return Math.floor(num).toString();
}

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
    fontSize: '14px',
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#495057',
    marginBottom: '15px'
  },
  stageBox: {
    backgroundColor: '#e7f3ff',
    border: '2px solid #007bff',
    borderRadius: '6px',
    padding: '10px',
    textAlign: 'center',
    fontSize: '13px',
    fontWeight: 'bold',
    marginBottom: '15px'
  },
  clickArea: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: '20px'
  },
  clickButton: {
    width: '120px',
    height: '120px',
    borderRadius: '50%',
    backgroundColor: '#28a745',
    color: 'white',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    fontSize: '40px',
    transition: 'transform 0.1s',
    boxShadow: '0 4px 8px rgba(0,0,0,0.2)',
    userSelect: 'none'
  },
  clickText: {
    fontSize: '12px',
    fontWeight: 'bold',
    marginTop: '5px'
  },
  clickPower: {
    fontSize: '10px',
    marginTop: '5px'
  },
  section: {
    marginBottom: '20px'
  },
  sectionTitle: {
    fontSize: '13px',
    fontWeight: 'bold',
    color: '#495057',
    marginBottom: '10px',
    borderBottom: '1px solid #dee2e6',
    paddingBottom: '5px'
  },
  resourceRow: {
    display: 'flex',
    alignItems: 'center',
    padding: '8px',
    backgroundColor: '#f8f9fa',
    borderRadius: '4px',
    marginBottom: '8px'
  },
  resourceIcon: {
    fontSize: '24px',
    marginRight: '10px'
  },
  resourceInfo: {
    flex: 1
  },
  resourceName: {
    fontSize: '12px',
    fontWeight: 'bold',
    color: '#212529'
  },
  resourceAmount: {
    fontSize: '11px',
    color: '#6c757d'
  },
  perSecond: {
    color: '#28a745',
    fontWeight: 'bold'
  },
  upgradeGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  upgradeCard: {
    backgroundColor: '#f8f9fa',
    border: '1px solid #dee2e6',
    borderRadius: '6px',
    padding: '10px'
  },
  upgradeName: {
    fontSize: '12px',
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: '4px',
    display: 'flex',
    justifyContent: 'space-between'
  },
  upgradeLevel: {
    fontSize: '10px',
    color: '#007bff',
    fontWeight: 'normal'
  },
  upgradeDescription: {
    fontSize: '10px',
    color: '#6c757d',
    marginBottom: '4px'
  },
  upgradeEffect: {
    fontSize: '10px',
    color: '#28a745',
    marginBottom: '8px',
    fontStyle: 'italic'
  },
  upgradeCost: {
    fontSize: '10px',
    marginBottom: '8px',
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap'
  },
  costItem: {
    backgroundColor: '#fff',
    padding: '2px 6px',
    borderRadius: '3px',
    border: '1px solid #dee2e6'
  },
  buyButton: {
    width: '100%',
    padding: '6px',
    border: 'none',
    borderRadius: '4px',
    color: 'white',
    fontSize: '11px',
    fontWeight: 'bold',
    transition: 'opacity 0.2s'
  },
  maxLevel: {
    textAlign: 'center',
    color: '#ffc107',
    fontWeight: 'bold',
    fontSize: '11px'
  },
  narrativeBox: {
    backgroundColor: '#f0e68c',
    border: '2px solid #daa520',
    borderRadius: '6px',
    padding: '15px',
    marginTop: '20px'
  },
  narrativeText: {
    fontSize: '11px',
    fontStyle: 'italic',
    color: '#654321',
    textAlign: 'center',
    lineHeight: '1.6',
    margin: 0
  }
};
