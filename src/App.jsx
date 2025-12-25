import React, { useState, useEffect } from 'react';
import './App.css';

const AimTrainer = () => {
  const [score, setScore] = useState(0);
  const [totalClicks, setTotalClicks] = useState(0); 
  const [gameDuration, setGameDuration] = useState(30);
  const [gameActive, setGameActive] = useState(false);
  const [showResults, setShowResults] = useState(false); 
  const [timeLeft, setTimeLeft] = useState(30);
  const [targetPos, setTargetPos] = useState({ top: '50%', left: '50%' });

  const [highScores, setHighScores] = useState(() => {
    const saved = localStorage.getItem('aimTrainerScores');
    return saved ? JSON.parse(saved) : { 15: 0, 30: 0, 60: 0 };
  });

  const moveTarget = () => {
    const randomTop = Math.floor(Math.random() * 85 + 5) + '%';
    const randomLeft = Math.floor(Math.random() * 85 + 5) + '%';
    setTargetPos({ top: randomTop, left: randomLeft });
  };

  const startGame = () => {
    setScore(0);
    setTotalClicks(0);
    setShowResults(false);
    setTimeLeft(gameDuration);
    setGameActive(true);
    moveTarget();
  };

  const handleTargetClick = (e) => {
    e.stopPropagation(); 
    setScore(prev => prev + 1);
    setTotalClicks(prev => prev + 1);
    moveTarget();
  };

  const handleMiss = () => {
    if (gameActive) {
      setTotalClicks(prev => prev + 1);
    }
  };

  useEffect(() => {
    let timer;
    if (gameActive && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [gameActive, timeLeft]);

  useEffect(() => {
    if (timeLeft === 0) {
      setGameActive(false);
      setShowResults(true);

      if (score > highScores[gameDuration]) {
        const newScores = { ...highScores, [gameDuration]: score };
        setHighScores(newScores);
        localStorage.setItem('aimTrainerScores', JSON.stringify(newScores));
      }
    }
  }, [timeLeft, score, highScores, gameDuration]);

  const accuracy = totalClicks > 0 ? Math.round((score / totalClicks) * 100) : 0;

  return (
    <div className="container">
      <h1>Aim Trainer</h1>
      
      <div className="stats-container">
        <p>Счет: <b>{score}</b></p>
        <p>Рекорд ({gameDuration}с): <b>{highScores[gameDuration]}</b></p>
        <p>Время: <b>{timeLeft}с</b></p>
      </div>

      <div className="settings">
        {!gameActive && (
          <div className="duration-picker">
            {[15, 30, 60].map((time) => (
              <button 
                key={time}
                className={`time-btn ${gameDuration === time ? 'active' : ''}`}
                onClick={() => { setGameDuration(time); setTimeLeft(time); }}
              >
                {time}с
              </button>
            ))}
          </div>
        )}
      </div>

      {!gameActive && !showResults && (
        <button className="start-button" onClick={startGame}>Начать игру</button>
      )}

      {!gameActive && showResults && (
        <button className="start-button" onClick={startGame}>Играть снова</button>
      )}

      <div className="game-field" onClick={handleMiss}>
        {gameActive && (
          <div 
            className="target"
            onClick={handleTargetClick}
            style={{ top: targetPos.top, left: targetPos.left }}
          />
        )}

        {showResults && (
          <div className="results-overlay">
            <h2>Время вышло!</h2>
            <p className="final-accuracy">Точность: {accuracy}%</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AimTrainer;