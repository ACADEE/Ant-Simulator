/**
 * Composant principal de l'application
 */

import { useEffect, useRef, useState } from 'react';
import { SimulationEngine } from './simulation/SimulationEngine';
import type { SimulationParams, GraphDataPoint } from './simulation/types';
import { KnowledgeLevel, SIMULATION_CONSTANTS } from './simulation/types';
import { CanvasStage } from './components/CanvasStage';
import { ControlPanel } from './components/ControlPanel';
import { MetricsHUD } from './components/MetricsHUD';
import { Dashboard } from './components/Dashboard';
import { ChallengePanel } from './components/ChallengePanel';
import { IdlePanel } from './components/IdlePanel';
import { ChallengeSystem, ChallengeId } from './game/ChallengeSystem';
import { IdleSystem, ResourceType } from './game/IdleSystem';
import './App.css';

function App() {
  // Paramètres initiaux
  const initialParams: SimulationParams = {
    numAnts: 150,
    speed: 1.0,
    contactRadius: 15,
    adoptionProbability: 0.7,
    sourceRadius: 45,
    seed: Date.now()
  };

  // État de l'application
  const [params, setParams] = useState<SimulationParams>(initialParams);
  const [obstacleMode, setObstacleMode] = useState(false);
  const [obstacleSize, setObstacleSize] = useState(30);
  const [gameMode, setGameMode] = useState<'challenges' | 'idle'>('challenges');
  const [, forceUpdate] = useState(0);

  // Données pour les graphiques
  const [missionData, setMissionData] = useState<GraphDataPoint[]>([]);
  const [foodData, setFoodData] = useState<GraphDataPoint[]>([]);
  const [informedData, setInformedData] = useState<GraphDataPoint[]>([]);
  const [distributionData, setDistributionData] = useState<GraphDataPoint[]>([]);
  const [deliveryData, setDeliveryData] = useState<GraphDataPoint[]>([]);

  // Références
  const engineRef = useRef<SimulationEngine>(new SimulationEngine(initialParams));
  const challengeSystemRef = useRef<ChallengeSystem>(new ChallengeSystem());
  const idleSystemRef = useRef<IdleSystem>(new IdleSystem());
  const lastUpdateRef = useRef<number>(0);
  const lastMetricsUpdateRef = useRef<number>(0);
  const animationFrameRef = useRef<number>(0);
  const lastDeliveryCountRef = useRef<number>(0);
  const challengeStartTimeRef = useRef<number>(0);

  // Boucle de simulation
  useEffect(() => {
    const animate = (timestamp: number) => {
      const engine = engineRef.current;

      if (lastUpdateRef.current === 0) {
        lastUpdateRef.current = timestamp;
        lastMetricsUpdateRef.current = timestamp;
      }

      const deltaTime = (timestamp - lastUpdateRef.current) / 1000; // Convertir en secondes
      lastUpdateRef.current = timestamp;

      // Mettre à jour la simulation
      engine.update(deltaTime);

      // Mettre à jour le système idle
      const idleSystem = idleSystemRef.current;
      idleSystem.update(deltaTime);

      // Ajouter la nourriture collectée au système idle
      const metrics = engine.getMetrics();
      if (metrics.totalFoodCollected > 0) {
        idleSystem.addResource(ResourceType.FOOD, metrics.totalFoodCollected);
      }

      // Mettre à jour la progression des défis
      updateChallengeProgress(deltaTime);

      // Mettre à jour les graphiques (4 fois par seconde)
      if (timestamp - lastMetricsUpdateRef.current >= SIMULATION_CONSTANTS.METRICS_UPDATE_INTERVAL) {
        updateGraphs();
        lastMetricsUpdateRef.current = timestamp;
      }

      // Forcer le re-render
      forceUpdate(prev => prev + 1);

      // Continuer l'animation
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  // Mettre à jour les données des graphiques
  const updateGraphs = () => {
    const engine = engineRef.current;
    const state = engine.getState();
    const metrics = engine.getMetrics();
    const time = Math.round(metrics.time);

    // Limiter l'historique
    const maxLength = SIMULATION_CONSTANTS.GRAPH_HISTORY_LENGTH;

    // 1. Fourmis avec mission
    setMissionData(prev => {
      const newData = [...prev, { time, value: metrics.propagationRate }];
      return newData.slice(-maxLength);
    });

    // 2. Nourriture collectée
    setFoodData(prev => {
      const newData = [...prev, { time, value: metrics.totalFoodCollected }];
      return newData.slice(-maxLength);
    });

    // 3. Fourmis informées
    setInformedData(prev => {
      const newData = [...prev, { time, value: metrics.informedAnts }];
      return newData.slice(-maxLength);
    });

    // 4. Distribution des connaissances
    const none = state.ants.filter(a => a.knowledgeLevel === KnowledgeLevel.NONE).length;
    const informed = state.ants.filter(a => a.knowledgeLevel === KnowledgeLevel.INFORMED).length;
    const experienced = state.ants.filter(a => a.knowledgeLevel === KnowledgeLevel.EXPERIENCED).length;

    setDistributionData(prev => {
      const newData = [...prev, { time, none, informed, experienced }];
      return newData.slice(-maxLength);
    });

    // 5. Activité de livraison (taux instantané)
    const currentDeliveries = metrics.totalFoodCollected;
    const deliveryRate = (currentDeliveries - lastDeliveryCountRef.current) * 4; // × 4 car on update 4x/seconde
    lastDeliveryCountRef.current = currentDeliveries;

    setDeliveryData(prev => {
      const newData = [...prev, { time, value: deliveryRate }];
      return newData.slice(-maxLength);
    });
  };

  // Handlers
  const handleStart = () => {
    engineRef.current.start();
  };

  const handlePause = () => {
    engineRef.current.pause();
  };

  const handleReset = () => {
    const newSeed = Date.now();
    const newParams = { ...params, seed: newSeed };
    setParams(newParams);
    engineRef.current.reset(newParams);

    // Réinitialiser les graphiques
    setMissionData([]);
    setFoodData([]);
    setInformedData([]);
    setDistributionData([]);
    setDeliveryData([]);
    lastDeliveryCountRef.current = 0;
    lastUpdateRef.current = 0;
    lastMetricsUpdateRef.current = 0;
  };

  const handleParamsChange = (newParams: Partial<SimulationParams>) => {
    const updatedParams = { ...params, ...newParams };
    setParams(updatedParams);
    engineRef.current.updateParams(newParams);
  };

  const handleToggleObstacleMode = () => {
    setObstacleMode(!obstacleMode);
  };

  const handleCanvasClick = (x: number, y: number) => {
    const challengeSystem = challengeSystemRef.current;
    const currentChallenge = challengeSystem.getCurrentChallenge();

    // Mode obstacle normal ou défi 1
    if (obstacleMode || currentChallenge?.id === ChallengeId.DETECTOR_PANNE) {
      engineRef.current.addObstacle({ x, y }, obstacleSize);
    }

    // Défi 2: Tempête de phéromones (clic pour effacer)
    if (currentChallenge?.id === ChallengeId.TEMPETE_PHEROMONES) {
      const cleared = engineRef.current.clearPheromonesInArea({ x, y }, 80);
      console.log(`Cleared ${cleared} pheromones`);
    }

    // Défi 4: Ajouter une source de nourriture
    if (currentChallenge?.id === ChallengeId.SOURCE_MIRACULEE) {
      engineRef.current.addFoodSource({ x, y });
    }
  };

  // Mettre à jour la progression des défis
  const updateChallengeProgress = (_deltaTime: number) => {
    const challengeSystem = challengeSystemRef.current;
    const currentChallenge = challengeSystem.getCurrentChallenge();

    if (!currentChallenge) return;

    const metrics = engineRef.current.getMetrics();
    const state = engineRef.current.getState();

    switch (currentChallenge.id) {
      case ChallengeId.DETECTOR_PANNE:
        // Objectif: collecter 50 unités de nourriture
        challengeSystem.updateProgress(
          ChallengeId.DETECTOR_PANNE,
          metrics.totalFoodCollected
        );
        break;

      case ChallengeId.TEMPETE_PHEROMONES:
        // Objectif: 80% des fourmis informées
        const informedPercent = (metrics.informedAnts / metrics.activeAnts) * 100;
        challengeSystem.updateProgress(
          ChallengeId.TEMPETE_PHEROMONES,
          informedPercent
        );
        break;

      case ChallengeId.MUTATION_COMPORTEMENTALE:
        // Défi personnalisé: l'utilisateur doit comparer deux configurations
        // On le marque comme complété manuellement après observation
        break;

      case ChallengeId.SOURCE_MIRACULEE:
        // Objectif: avoir au moins 2 sources et observer la migration
        if (state.foodSources.length >= 2) {
          challengeSystem.updateProgress(ChallengeId.SOURCE_MIRACULEE, 1);
        }
        break;

      case ChallengeId.SAUVEUR_NID:
        // Objectif: survivre 60 secondes
        const elapsed = (Date.now() - challengeStartTimeRef.current) / 1000;
        challengeSystem.updateProgress(ChallengeId.SAUVEUR_NID, elapsed);
        break;
    }
  };

  // Démarrer un défi
  const handleStartChallenge = (challengeId: ChallengeId) => {
    const challengeSystem = challengeSystemRef.current;

    if (challengeSystem.startChallenge(challengeId)) {
      // Réinitialiser la simulation
      handleReset();

      // Configuration spéciale pour certains défis
      if (challengeId === ChallengeId.DETECTOR_PANNE) {
        setObstacleMode(true);
        setObstacleSize(60); // Gros obstacle
      }

      if (challengeId === ChallengeId.SAUVEUR_NID) {
        // Ajouter une zone interdite autour du nid
        const state = engineRef.current.getState();
        const nest = state.nest;
        // Ajouter plusieurs obstacles autour du nid
        for (let i = 0; i < 8; i++) {
          const angle = (i / 8) * Math.PI * 2;
          const distance = 80;
          const x = nest.position.x + Math.cos(angle) * distance;
          const y = nest.position.y + Math.sin(angle) * distance;
          engineRef.current.addObstacle({ x, y }, 25);
        }
      }

      challengeStartTimeRef.current = Date.now();
      engineRef.current.start();
    }
  };

  // Réinitialiser un défi
  const handleResetChallenge = (challengeId: ChallengeId) => {
    challengeSystemRef.current.resetChallenge(challengeId);
    handleReset();
    setObstacleMode(false);
  };

  // Acheter un upgrade idle
  const handleBuyUpgrade = (upgradeType: any) => {
    idleSystemRef.current.buyUpgrade(upgradeType);
    forceUpdate(prev => prev + 1);
  };

  // Clic idle
  const handleIdleClick = () => {
    idleSystemRef.current.click();
    forceUpdate(prev => prev + 1);
  };

  const engine = engineRef.current;
  const state = engine.getState();
  const metrics = engine.getMetrics();
  const pheromoneTrails = engine.getPheromoneSystem().getTrails();
  const challengeSystem = challengeSystemRef.current;
  const gameState = challengeSystem.getGameState();
  const idleState = idleSystemRef.current.getState();

  // Vérifier si le mode idle est débloqué
  const isIdleModeUnlocked = gameState.unlockedIdleMode;

  return (
    <div className="app">
      <header className="app-header">
        <h1>🐜 ESSAIM - L'Éveil des Fourmis Digitales</h1>
        <p className="subtitle">
          {gameMode === 'challenges'
            ? 'Défis • Intelligence collective • Émergence'
            : 'Mode Évolution • Idle Game • Conscience émergente'}
        </p>

        {/* Toggle de mode */}
        <div style={{ marginTop: '10px' }}>
          <button
            onClick={() => setGameMode('challenges')}
            style={{
              ...toggleButtonStyle,
              backgroundColor: gameMode === 'challenges' ? '#007bff' : '#6c757d'
            }}
          >
            🎮 Défis
          </button>
          <button
            onClick={() => setGameMode('idle')}
            disabled={!isIdleModeUnlocked}
            style={{
              ...toggleButtonStyle,
              backgroundColor: gameMode === 'idle' ? '#007bff' : '#6c757d',
              marginLeft: '10px',
              opacity: isIdleModeUnlocked ? 1 : 0.5,
              cursor: isIdleModeUnlocked ? 'pointer' : 'not-allowed'
            }}
          >
            🌌 Évolution {!isIdleModeUnlocked && '🔒'}
          </button>
        </div>
      </header>

      <div className="app-layout">
        <aside className="sidebar-left">
          {gameMode === 'challenges' ? (
            <>
              <ControlPanel
                params={params}
                isRunning={state.isRunning}
                isPaused={state.isPaused}
                obstacleMode={obstacleMode}
                obstacleSize={obstacleSize}
                onStart={handleStart}
                onPause={handlePause}
                onReset={handleReset}
                onParamsChange={handleParamsChange}
                onToggleObstacleMode={handleToggleObstacleMode}
                onObstacleSizeChange={setObstacleSize}
              />

              <div style={{ marginTop: '20px' }}>
                <MetricsHUD metrics={metrics} />
              </div>
            </>
          ) : (
            <IdlePanel
              idleState={idleState}
              onBuyUpgrade={handleBuyUpgrade}
              onClick={handleIdleClick}
            />
          )}
        </aside>

        <main className="main-content">
          <div className="canvas-container">
            <CanvasStage
              state={state}
              obstacleMode={obstacleMode}
              obstacleSize={obstacleSize}
              pheromoneTrails={pheromoneTrails}
              onCanvasClick={handleCanvasClick}
            />
          </div>

          {gameMode === 'challenges' && (
            <Dashboard
              missionData={missionData}
              foodData={foodData}
              informedData={informedData}
              distributionData={distributionData}
              deliveryData={deliveryData}
            />
          )}
        </main>

        {gameMode === 'challenges' && (
          <aside className="sidebar-right">
            <ChallengePanel
              challenges={challengeSystem.getAllChallenges()}
              currentChallenge={challengeSystem.getCurrentChallenge()}
              onStartChallenge={handleStartChallenge}
              onResetChallenge={handleResetChallenge}
            />
          </aside>
        )}
      </div>

      <footer className="app-footer">
        <p>
          v3.0 • Gamified Edition • React + TypeScript • Score: {gameState.totalScore}
        </p>
      </footer>
    </div>
  );
}

const toggleButtonStyle: React.CSSProperties = {
  padding: '8px 20px',
  border: 'none',
  borderRadius: '6px',
  color: 'white',
  fontSize: '14px',
  fontWeight: 'bold',
  cursor: 'pointer',
  transition: 'all 0.3s'
};

export default App;
