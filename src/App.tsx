/**
 * Composant principal de l'application
 */

import { useEffect, useRef, useState } from 'react';
import { SimulationEngine } from './simulation/SimulationEngine';
import type { SimulationParams, GraphDataPoint, GameChallenge } from './simulation/types';
import { KnowledgeLevel, SIMULATION_CONSTANTS, GameStatus } from './simulation/types';
import { CanvasStage } from './components/CanvasStage';
import { ControlPanel } from './components/ControlPanel';
import { MetricsHUD } from './components/MetricsHUD';
import { Dashboard } from './components/Dashboard';
import { GamePanel } from './components/GamePanel';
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
  const [, forceUpdate] = useState(0);

  // État de gamification
  const [challenges, setChallenges] = useState<GameChallenge[]>([
    {
      id: 1,
      name: '🔧 Le Détecteur de Panne',
      description: 'Placez un obstacle géant au milieu du chemin entre une source et le nid.',
      objective: 'Observer la capacité d\'adaptation de l\'essaim face à un obstacle',
      icon: '🚧',
      status: GameStatus.UNLOCKED
    },
    {
      id: 2,
      name: '🌦️ La Tempête de Phéromones',
      description: 'Effacez une zone entière de phéromones pour simuler une perte de repères.',
      objective: 'Observer comment l\'essaim reconstruit sa mémoire collective',
      icon: '💨',
      status: GameStatus.LOCKED
    },
    {
      id: 3,
      name: '🔮 Mutation Comportementale',
      description: 'Modifiez la probabilité d\'adoption (20% puis 80%) pour voir l\'impact.',
      objective: 'Comprendre le rôle de la diffusion d\'information',
      icon: '⚗️',
      status: GameStatus.LOCKED
    },
    {
      id: 4,
      name: '🧭 La Source Miraculée',
      description: 'Ajoutez une seconde source plus proche ou plus riche.',
      objective: 'Observer l\'optimisation émergente du choix collectif',
      icon: '✨',
      status: GameStatus.LOCKED
    },
    {
      id: 5,
      name: '🔥 Le Sauveur du Nid',
      description: 'Déclenchez une alerte feu qui bloque temporairement l\'accès au nid.',
      objective: 'Illustrer la coordination sous contrainte',
      icon: '🚨',
      status: GameStatus.LOCKED
    }
  ]);
  const [activeChallenge, setActiveChallenge] = useState<number | null>(null);
  const [fireZoneActive, setFireZoneActive] = useState(false);

  // Données pour les graphiques
  const [missionData, setMissionData] = useState<GraphDataPoint[]>([]);
  const [foodData, setFoodData] = useState<GraphDataPoint[]>([]);
  const [informedData, setInformedData] = useState<GraphDataPoint[]>([]);
  const [distributionData, setDistributionData] = useState<GraphDataPoint[]>([]);
  const [deliveryData, setDeliveryData] = useState<GraphDataPoint[]>([]);
  const [remainingFoodData, setRemainingFoodData] = useState<GraphDataPoint[]>([]);

  // Références
  const engineRef = useRef<SimulationEngine>(new SimulationEngine(initialParams));
  const lastUpdateRef = useRef<number>(0);
  const lastMetricsUpdateRef = useRef<number>(0);
  const animationFrameRef = useRef<number>(0);
  const lastDeliveryCountRef = useRef<number>(0);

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

    // 6. Nourriture restante par source
    const remainingBySource: any = { time };
    state.foodSources.forEach((source) => {
      remainingBySource[`source${source.id}`] = source.capacity;
    });
    setRemainingFoodData(prev => {
      const newData = [...prev, remainingBySource];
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
    setRemainingFoodData([]);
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
    if (obstacleMode) {
      engineRef.current.addObstacle({ x, y }, obstacleSize);
    } else if (activeChallenge === 2) {
      // Jeu 2: Effacer les phéromones dans une zone
      engineRef.current.getPheromoneSystem().clearPheromonesInArea({ x, y }, 80);
    } else if (activeChallenge === 4) {
      // Jeu 4: Ajouter une nouvelle source
      const state = engineRef.current.getState();
      const nestPos = state.nest.position;
      const distanceToNest = Math.sqrt(
        Math.pow(x - nestPos.x, 2) + Math.pow(y - nestPos.y, 2)
      );
      if (distanceToNest > 100) {
        // Au moins 100px du nid
        engineRef.current.addFoodSource({ x, y }, params.sourceRadius, 150);
      }
    }
  };

  const handleActivateChallenge = (id: number) => {
    setActiveChallenge(id);
    setChallenges(prev =>
      prev.map(c => (c.id === id ? { ...c, status: GameStatus.ACTIVE } : c))
    );

    // Actions spécifiques par challenge
    switch (id) {
      case 1: // Le Détecteur de Panne
        setObstacleMode(true);
        setObstacleSize(60); // Obstacle géant
        break;

      case 2: // La Tempête de phéromones
        // Mode: cliquer pour effacer les phéromones
        break;

      case 3: // Mutation comportementale
        // Réduire d'abord à 20%
        handleParamsChange({ adoptionProbability: 0.2 });
        break;

      case 4: // La Source Miraculée
        // Mode: cliquer pour ajouter une source
        break;

      case 5: // Le Sauveur du Nid
        // Activer la zone de feu
        setFireZoneActive(true);
        break;
    }
  };

  const handleCompleteChallenge = (id: number) => {
    setChallenges(prev => {
      const updated = prev.map(c => {
        if (c.id === id) {
          return { ...c, status: GameStatus.COMPLETED };
        }
        // Débloquer le suivant
        if (c.id === id + 1) {
          return { ...c, status: GameStatus.UNLOCKED };
        }
        return c;
      });
      return updated;
    });

    setActiveChallenge(null);

    // Nettoyage après challenge
    switch (id) {
      case 1: // Le Détecteur de Panne
        setObstacleMode(false);
        setObstacleSize(30);
        break;

      case 3: // Mutation comportementale
        // Restaurer la probabilité par défaut
        handleParamsChange({ adoptionProbability: 0.7 });
        break;

      case 5: // Le Sauveur du Nid
        setFireZoneActive(false);
        break;
    }
  };

  const engine = engineRef.current;
  const state = engine.getState();
  const metrics = engine.getMetrics();

  return (
    <div className="app">
      <header className="app-header">
        <h1>🐜 SIMULATION FOURMIS DIGITALES</h1>
        <p className="subtitle">Intelligence en essaim • Transmission d'info par contact</p>
      </header>

      <div className="app-layout">
        <aside className="sidebar-left">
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

          <div style={{ marginTop: '20px' }}>
            <GamePanel
              challenges={challenges}
              activeChallenge={activeChallenge}
              onActivateChallenge={handleActivateChallenge}
              onCompleteChallenge={handleCompleteChallenge}
              simulationState={state}
            />
          </div>
        </aside>

        <main className="main-content">
          <div className="canvas-container">
            <CanvasStage
              state={state}
              obstacleMode={obstacleMode}
              obstacleSize={obstacleSize}
              onCanvasClick={handleCanvasClick}
              activeChallenge={activeChallenge}
              fireZoneActive={fireZoneActive}
            />
          </div>

          <Dashboard
            missionData={missionData}
            foodData={foodData}
            informedData={informedData}
            distributionData={distributionData}
            deliveryData={deliveryData}
            remainingFoodData={remainingFoodData}
            foodSources={state.foodSources}
          />
        </main>
      </div>

      <footer className="app-footer">
        <p>
          v2.0 • React + TypeScript + Canvas API • Seed: {params.seed}
        </p>
      </footer>
    </div>
  );
}

export default App;
