import { useState, useEffect } from 'react'
import './App.css'
import { translations, Language } from './translations'

interface Pokemon {
  id: number;
  name: string;
  koreanName: string;
  imageUrl: string;
}

interface Score {
  name: string;
  score: number;
  date: string;
}

interface Generation {
  id: number;
  start: number;
  end: number;
  name: string;
}

const generations: Generation[] = [
  { id: 1, start: 1, end: 151, name: 'Generation 1' },
  { id: 2, start: 152, end: 251, name: 'Generation 2' },
  { id: 3, start: 252, end: 386, name: 'Generation 3' },
  { id: 4, start: 387, end: 493, name: 'Generation 4' },
  { id: 5, start: 494, end: 649, name: 'Generation 5' },
  { id: 6, start: 650, end: 721, name: 'Generation 6' },
  { id: 7, start: 722, end: 809, name: 'Generation 7' },
  { id: 8, start: 810, end: 905, name: 'Generation 8' },
  { id: 9, start: 906, end: 1008, name: 'Generation 9' }
];

function App() {
  const [score, setScore] = useState(0)
  const [attempts, setAttempts] = useState(0)
  const [showResult, setShowResult] = useState(false)
  const [loading, setLoading] = useState(true)
  const [pokemon, setPokemon] = useState<Pokemon | null>(null)
  const [options, setOptions] = useState<string[]>([])
  const [_selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [_selectedPokemon, setSelectedPokemon] = useState<Pokemon | null>(null)
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null)
  const [language, setLanguage] = useState<Language>('ko')
  const [selectedGenerations, setSelectedGenerations] = useState<number[]>(generations.map(gen => gen.id))
  const [showLanding, setShowLanding] = useState(true)
  const [playerName, setPlayerName] = useState('')
  const [scores, setScores] = useState<Score[]>([])

  useEffect(() => {
    // Load saved scores from localStorage
    const savedScores = localStorage.getItem('pokemonQuizScores');
    if (savedScores) {
      setScores(JSON.parse(savedScores));
    }
  }, []);

  const saveScore = () => {
    if (playerName.trim() && attempts >= 10) { // Only save when game is finished
      const newScore = {
        name: playerName.trim(),
        score,
        date: new Date().toISOString()
      };
      const updatedScores = [...scores, newScore]
        .sort((a, b) => b.score - a.score)
        .slice(0, 10); // Keep only top 10 scores
      setScores(updatedScores);
      localStorage.setItem('pokemonQuizScores', JSON.stringify(updatedScores));
    }
  };

  // Function to get a random number between min and max (inclusive)
  const getRandomNumber = (min: number, max: number) => {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  // Function to capitalize first letter
  const capitalizeFirst = (str: string) => {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  // Function to fetch a random Pokemon from selected generation
  const fetchRandomPokemon = async () => {
    try {
      setLoading(true);
      if (selectedGenerations.length === 0) return null;

      // Get random generation from selected ones
      const randomGenIndex = Math.floor(Math.random() * selectedGenerations.length);
      const selectedGen = generations.find(g => g.id === selectedGenerations[randomGenIndex]);
      if (!selectedGen) return null;

      const randomId = getRandomNumber(selectedGen.start, selectedGen.end);
      const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${randomId}`);
      const data = await response.json();
      
      const speciesResponse = await fetch(data.species.url);
      const speciesData = await speciesResponse.json();
      
      const koreanName = speciesData.names.find(
        (name: any) => name.language.name === 'ko'
      )?.name || data.name;
      
      return {
        id: data.id,
        name: data.name,
        koreanName: koreanName,
        imageUrl: data.sprites.other['official-artwork'].front_default || data.sprites.front_default
      };
    } catch (error) {
      console.error('Error fetching Pokemon:', error);
      return null;
    }
  }

  // Function to generate wrong options from the same generation
  const generateOptions = async (correctPokemon: Pokemon) => {
    const wrongOptions: string[] = [];
    const currentGen = generations.find(g => g.id === selectedGenerations[0]);
    if (!currentGen) return [];
    
    while (wrongOptions.length < 3) {
      const randomId = getRandomNumber(currentGen.start, currentGen.end);
      const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${randomId}`);
      const data = await response.json();
      const speciesResponse = await fetch(data.species.url);
      const speciesData = await speciesResponse.json();
      const koreanName = speciesData.names.find(
        (name: any) => name.language.name === 'ko'
      )?.name || data.name;

      if (data.name !== correctPokemon.name 
          && !wrongOptions.includes(language === 'ko' ? koreanName : data.name)) {
        wrongOptions.push(language === 'ko' ? koreanName : data.name);
      }
    }

    const allOptions = [...wrongOptions, language === 'ko' ? correctPokemon.koreanName : correctPokemon.name]
      .map(name => capitalizeFirst(name))
      .sort(() => Math.random() - 0.5);

    return allOptions;
  }

  // Function to load new question
  const loadNewQuestion = async () => {
    try {
      setLoading(true);
      const newPokemon = await fetchRandomPokemon();
      if (newPokemon) {
        const newOptions = await generateOptions(newPokemon);
        setPokemon(newPokemon);
        setOptions(newOptions);
      }
    } catch (error) {
      console.error('Error loading question:', error);
    } finally {
      setLoading(false);
    }
  }

  // Load first question when component mounts
  useEffect(() => {
    loadNewQuestion();
  }, []);

  // Reload options when language changes
  useEffect(() => {
    if (pokemon) {
      generateOptions(pokemon).then(newOptions => setOptions(newOptions));
    }
  }, [language]);

  const handleAnswer = async (answer: string) => {
    setSelectedAnswer(answer);
    const correctAnswer = language === 'ko' ? pokemon?.koreanName : pokemon?.name;
    const correct = pokemon && answer.toLowerCase() === correctAnswer?.toLowerCase();
    setIsCorrect(correct);

    if (correct) {
      setScore(score + 1);
    }
    
    setShowResult(true);
  }

  const handleNextQuestion = () => {
    // If game is completed (10 attempts), reset everything
    if (attempts >= 10) {
      saveScore();
      setScore(0);
      setAttempts(0);
      setShowResult(false);
      setSelectedAnswer(null);
      setSelectedPokemon(null);
      setIsCorrect(null);
      loadNewQuestion();
      return;
    }

    const newAttempts = attempts + 1;
    setAttempts(newAttempts);
    
    // Check if game is completed (10 attempts)
    if (newAttempts >= 10) {
      setShowResult(true);
      return;
    }

    setShowResult(false);
    setSelectedAnswer(null);
    setSelectedPokemon(null);
    setIsCorrect(null);
    loadNewQuestion();
  }

  const handleGenerationChange = (genId: number) => {
    setSelectedGenerations(prev => {
      if (prev.includes(genId)) {
        // If it's the last selected generation, don't remove it
        if (prev.length === 1) return prev;
        return prev.filter(id => id !== genId);
      } else {
        return [...prev, genId];
      }
    });
    setShowResult(false);
    setSelectedAnswer(null);
    setSelectedPokemon(null);
    setIsCorrect(null);
    loadNewQuestion();
  }

  const handleSelectAll = () => {
    setSelectedGenerations(prev => {
      if (prev.length === generations.length) {
        // If all are selected, keep only the first one
        return [1];
      } else {
        // Select all generations
        return generations.map(gen => gen.id);
      }
    });
    setShowResult(false);
    setSelectedAnswer(null);
    setSelectedPokemon(null);
    setIsCorrect(null);
    loadNewQuestion();
  }

  const startGame = () => {
    if (!playerName.trim()) {
      alert(translations[language].enterName);
      return;
    }
    setShowLanding(false);
    loadNewQuestion();
  }

  const startWithNewName = () => {
    setShowLanding(true);
    setShowResult(false);
    setScore(0);
    setAttempts(0);
    setSelectedAnswer(null);
    setSelectedPokemon(null);
    setIsCorrect(null);
  };

  if (loading || !pokemon) {
    return (
      <div className="quiz-container">
        <h2>{translations[language].loading}</h2>
      </div>
    );
  }

  if (showLanding) {
    return (
      <div className="landing-container">
        <h1 className="landing-title">{translations[language].title}</h1>
        <div className="landing-content">
          <div className="landing-description">
            <p>{translations[language].landingDescription}</p>
          </div>
          <div className="player-name-input">
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder={translations[language].enterName}
              className="name-input"
            />
          </div>
          <div className="landing-controls">
            <div className="language-selector">
              <button 
                className={`language-button ${language === 'en' ? 'active' : ''}`}
                onClick={() => setLanguage('en')}
              >
                English
              </button>
              <button 
                className={`language-button ${language === 'ko' ? 'active' : ''}`}
                onClick={() => setLanguage('ko')}
              >
                한국어
              </button>
            </div>
            <div className="generation-selector">
              <div className="generation-checkboxes">
                <label className="generation-checkbox select-all">
                  <input
                    type="checkbox"
                    checked={selectedGenerations.length === generations.length}
                    onChange={handleSelectAll}
                  />
                  <span>{translations[language].selectAll}</span>
                </label>
                {generations.map(gen => (
                  <label key={gen.id} className="generation-checkbox">
                    <input
                      type="checkbox"
                      checked={selectedGenerations.includes(gen.id)}
                      onChange={() => handleGenerationChange(gen.id)}
                    />
                    <span>{translations[language].generations[gen.id]}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
          <button onClick={startGame} className="start-button">
            {translations[language].startGame}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="quiz-container">
      <div className="controls-container">
        <div className="language-selector">
          <button 
            className={`language-button ${language === 'en' ? 'active' : ''}`}
            onClick={() => setLanguage('en')}
          >
            English
          </button>
          <button 
            className={`language-button ${language === 'ko' ? 'active' : ''}`}
            onClick={() => setLanguage('ko')}
          >
            한국어
          </button>
        </div>
        <div className="generation-selector">
          <div className="generation-checkboxes">
            <label className="generation-checkbox select-all">
              <input
                type="checkbox"
                checked={selectedGenerations.length === generations.length}
                onChange={handleSelectAll}
              />
              <span>{translations[language].selectAll}</span>
            </label>
            {generations.map(gen => (
              <label key={gen.id} className="generation-checkbox">
                <input
                  type="checkbox"
                  checked={selectedGenerations.includes(gen.id)}
                  onChange={() => handleGenerationChange(gen.id)}
                />
                <span>{translations[language].generations[gen.id]}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      <h1>{translations[language].title}</h1>
      
      <div className="score-section">
        <div>{translations[language].score}: {score}</div>
        <div className="attempts-section">
          {translations[language].attempt}: {attempts + 1}/10
        </div>
        <div className="player-name">
          {playerName}
        </div>
      </div>

      <div className="pokemon-image-container">
        <img 
          src={pokemon.imageUrl}
          alt="Pokemon"
          className={!showResult ? 'silhouette' : ''}
        />
      </div>

      {!showResult ? (
        <div className="options-container">
          {options.map((option, index) => (
            <button
              key={index}
              onClick={() => handleAnswer(option)}
              className="option-button"
            >
              {option}
            </button>
          ))}
        </div>
      ) : (
        <div className="result-container">
          {attempts >= 10 ? (
            <>
              <h2 className="correct">{translations[language].gameComplete}</h2>
              <div className="final-score-container">
                <h3>{translations[language].finalScore}</h3>
                <div className="final-score">{score}/10</div>
                <div className="player-name">
                  {playerName}
                </div>
              </div>
              <div className="high-scores">
                <h3>{translations[language].highScores}</h3>
                <div className="current-score">
                  <div className="score-item current">
                    <span className="score-rank">*</span>
                    <span className="score-name">{playerName}</span>
                    <span className="score-value">{score}/10</span>
                    <span className="score-date">{new Date().toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="scores-list">
                  {scores.map((score, index) => (
                    <div key={index} className="score-item">
                      <span className="score-rank">{index + 1}.</span>
                      <span className="score-name">{score.name}</span>
                      <span className="score-value">{score.score}/10</span>
                      <span className="score-date">{new Date(score.date).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="button-container">
                <button onClick={() => {
                  saveScore();
                  handleNextQuestion();
                }} className="next-button">
                  {translations[language].playAgain}
                </button>
                <button onClick={startWithNewName} className="next-button">
                  {translations[language].startWithNewName}
                </button>
              </div>
            </>
          ) : (
            <>
              <h2 className={isCorrect ? 'correct' : 'incorrect'}>
                {isCorrect ? translations[language].correct : translations[language].incorrect}
              </h2>
              <p className="answer-text">
                {translations[language].answerWas}: #{pokemon.id} {capitalizeFirst(language === 'ko' ? pokemon.koreanName : pokemon.name)}
              </p>
              <button onClick={handleNextQuestion} className="next-button">
                {translations[language].nextPokemon}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}

export default App
