import React, { useRef, useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Alert,
  Dimensions,
} from "react-native";
import { GameEngine } from "react-native-game-engine";
import * as NavigationBar from "expo-navigation-bar";
import { useAuth } from "../../context/AuthContext";
import { useIsFocused } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import ShipFactory from "../../components/game/entities/Ship";
import MovementSystem from "../../components/game/systems/MovementSystem";
import PhysicsSystem from "../../components/game/systems/PhysicsSystem";
import SpawningSystem from "../../components/game/systems/SpawningSystem";
import { useDispatch } from "react-redux";
import { saveCurrentProgress } from "../../redux/playerReducer";
import PlayerHUDFactory from "../../components/game/entities/PlayerHUD";
import HUDSyncSystem from "../../components/game/systems/HUDSyncSystem";
import { useSelector } from "react-redux";

const { width, height } = Dimensions.get("window");

const ScoreDisplay = ({ value }) => (
  <View style={styles.scoreContainer}>
    <Text style={styles.scoreText}>Puntaje: {value}</Text>
  </View>
);

const GameScreen = ({ navigation }) => {
  const engineRef = useRef(null);
  const { user, userProfile, setUserProfile, logout } = useAuth();
  const [running, setRunning] = useState(true);
  const [score, setScore] = useState(0);
  const dispatch = useDispatch();

  const selectedShip = useSelector((s) => s.player.selectedShip ?? 0);
  const baseEntities = ShipFactory(selectedShip);

  const isFocused = useIsFocused();

  const handleSaveAndExit = async () => {
    await dispatch(saveCurrentProgress());
    navigation.navigate("MainTabs", { screen: "HomeTab" });
  };

  useEffect(() => {
    NavigationBar.setVisibilityAsync("hidden");
    NavigationBar.setBehaviorAsync("overlay-swipe");
    return () => {
      NavigationBar.setVisibilityAsync("visible");
    };
  }, []);

  const initialEntities = {
    ...baseEntities,
    hud: PlayerHUDFactory({
      lives: baseEntities.ship?.lives ?? 0,
      shield: baseEntities.ship?.shield ?? 0,
    }),
    score: { value: 0, renderer: <ScoreDisplay value={0} /> },
  };

  useEffect(() => {
    if (!engineRef.current) return;
    try {
      const updatedBase = ShipFactory(Number(selectedShip));
      const updatedEntities = {
        ...updatedBase,
        hud: PlayerHUDFactory({
          lives: updatedBase.ship?.lives ?? 0,
          shield: updatedBase.ship?.shield ?? 0,
        }),
        score: { value: score, renderer: <ScoreDisplay value={score} /> },
      };
      engineRef.current.swap(updatedEntities);
    } catch (err) {
      console.warn("Error swapping entities for selectedShip:", err);
    }
  }, [selectedShip]);

  const handleGameEvent = async (e) => {
    switch (e.type) {
      case "game-over":
        setRunning(false);
        setScore(e.score);

        if (user && userProfile) {
          if (e.score > userProfile.bestScore) {
            setUserProfile((prev) => ({ ...prev, bestScore: e.score }));
          }
        }

        break;
      case "asteroid-hit":
        break;
      case "ship-hit":
        break;
      default:
        break;
    }
  };

  const resetGame = () => {
    setScore(0);
    engineRef.current.swap(initialEntities);
    setRunning(true);
  };

  return (
    <View style={styles.container}>
      {isFocused && <StatusBar hidden={true} />}
      <GameEngine
        key={`engine-${selectedShip}`}
        ref={engineRef}
        style={styles.gameArea}
        systems={[MovementSystem, PhysicsSystem, SpawningSystem, HUDSyncSystem]}
        entities={initialEntities}
        running={running}
        onEvent={handleGameEvent}
      />
      {!running && (
        <View style={styles.gameOverOverlay}>
          <Text style={styles.gameOverText}>GAME OVER</Text>
          <Text style={styles.finalScoreText}>Puntaje: {score}</Text>

          <TouchableOpacity onPress={resetGame} style={styles.resetButton}>
            <Text style={styles.resetButtonText}>Jugar de Nuevo</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleSaveAndExit}
            style={styles.homeButton}
          >
            <Text style={styles.buttonText}>Ir a Home</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "black"
  },
  gameArea: {
    flex: 1,
    backgroundColor: "#000000"
  },
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "black",
  },
  menuButton: {
    padding: 8,
    borderRadius: 5,
    backgroundColor: "#333"
  },
  buttonText: {
    color: "white",
    fontWeight: "bold"
  },
  scoreContainer: {
    position: "absolute",
    top: 30,
    left: 10,
    zIndex: 10,
  },
  scoreText: {
    color: "#00FF7F",
    fontSize: 24,
    fontWeight: "bold"
  },
  gameOverOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 100,
  },
  gameOverText: {
    fontSize: 40,
    color: "red",
    fontWeight: "bold",
    marginBottom: 20,
  },
  finalScoreText: {
    fontSize: 24,
    color: "#00FF7F",
    marginBottom: 30
  },
  resetButton: {
    backgroundColor: "#00FF7F",
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  resetButtonText: {
    color: "black",
    fontWeight: "bold"
  },
  homeButton: {
    backgroundColor: "#00BFFF",
    padding: 15,
    borderRadius: 8,
  },
});

export default GameScreen;
