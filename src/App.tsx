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
import { ChallengesPanel } from './components/ChallengesPanel';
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
  const [activityMode, setActivityMode] = useState(false);
  const [eraseRadius, setEraseRadius] = useState(40);
  const [, forceUpdate] = useState(0);

  // Données pour les graphiques
  const [missionData, setMissionData] = useState<GraphDataPoint[]>([]);
  const [foodData, setFoodData] = useState<GraphDataPoint[]>([]);
  const [informedData, setInformedData] = useState<GraphDataPoint[]>([]);
  const [distributionData, setDistributionData] = useState<GraphDataPoint[]>([]);
  const [deliveryData, setDeliveryData] = useState<GraphDataPoint[]>([]);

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
    if (!obstacleMode) {
      setActivityMode(false); // Désactiver le mode activité si on active les obstacles
    }
  };

  const handleToggleActivityMode = () => {
    setActivityMode(!activityMode);
    if (!activityMode) {
      setObstacleMode(false); // Désactiver le mode obstacle si on active le mode activité
    }
  };

  const handleCanvasClick = (x: number, y: number) => {
    if (obstacleMode) {
      engineRef.current.addObstacle({ x, y }, obstacleSize);
    }
  };

  const handleCanvasMove = (x: number, y: number) => {
    if (activityMode) {
      engineRef.current.erasePheromoneArea({ x, y }, eraseRadius);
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
        {/* Colonne gauche : Contrôles */}
        <aside className="sidebar-left">
          <ControlPanel
            params={params}
            isRunning={state.isRunning}
            isPaused={state.isPaused}
            obstacleMode={obstacleMode}
            obstacleSize={obstacleSize}
            activityMode={activityMode}
            eraseRadius={eraseRadius}
            onStart={handleStart}
            onPause={handlePause}
            onReset={handleReset}
            onParamsChange={handleParamsChange}
            onToggleObstacleMode={handleToggleObstacleMode}
            onObstacleSizeChange={setObstacleSize}
            onToggleActivityMode={handleToggleActivityMode}
            onEraseRadiusChange={setEraseRadius}
          />

          <MetricsHUD metrics={metrics} />
        </aside>

        {/* Centre : Canvas */}
        <main className="main-content">
          <div className="canvas-container">
            <CanvasStage
              state={state}
              obstacleMode={obstacleMode}
              obstacleSize={obstacleSize}
              activityMode={activityMode}
              eraseRadius={eraseRadius}
              onCanvasClick={handleCanvasClick}
              onCanvasMove={handleCanvasMove}
            />
          </div>
        </main>

        {/* Colonne droite : Défis */}
        <aside className="sidebar-right">
          <ChallengesPanel />
        </aside>

        {/* Bas : Graphiques */}
        <div className="dashboard-area">
          <Dashboard
            missionData={missionData}
            foodData={foodData}
            informedData={informedData}
            distributionData={distributionData}
            deliveryData={deliveryData}
          />
        </div>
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
