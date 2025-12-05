export type Language = 'en' | 'ko';

export interface Translations {
  title: string;
  score: string;
  loading: string;
  correct: string;
  incorrect: string;
  answerWas: string;
  nextPokemon: string;
  youSelected: string;
  gameComplete: string;
  finalScore: string;
  playAgain: string;
  attempt: string;
  selectAll: string;
  startGame: string;
  landingDescription: string;
  enterName: string;
  highScores: string;
  startWithNewName: string;
  generations: {
    [key: number]: string;
  };
}

export const translations: Record<Language, Translations> = {
  en: {
    title: "Who's that Pokemon?",
    score: "Score",
    loading: "Loading...",
    correct: "Correct!",
    incorrect: "Incorrect!",
    answerWas: "The answer was",
    nextPokemon: "Next Pokemon",
    youSelected: "You selected",
    gameComplete: "Congratulations! You've completed the game!",
    finalScore: "Final Score",
    playAgain: "Play Again",
    attempt: "Attempt",
    selectAll: "Select All",
    startGame: "Start Game",
    landingDescription: "Test your Pokemon knowledge! Guess the Pokemon from its silhouette. You have 10 attempts to get as many correct as possible. Select your preferred generations and language to begin.",
    enterName: "Enter your name",
    highScores: "High Scores",
    startWithNewName: "Start with Another Name",
    generations: {
      1: "Generation 1",
      2: "Generation 2",
      3: "Generation 3",
      4: "Generation 4",
      5: "Generation 5",
      6: "Generation 6",
      7: "Generation 7",
      8: "Generation 8",
      9: "Generation 9"
    }
  },
  ko: {
    title: "이 포켓몬은 누구일까요?",
    score: "점수",
    loading: "로딩중...",
    correct: "정답입니다!",
    incorrect: "틀렸습니다!",
    answerWas: "정답은",
    nextPokemon: "다음 포켓몬",
    youSelected: "선택한 답",
    gameComplete: "축하합니다! 게임을 완료했습니다!",
    finalScore: "최종 점수",
    playAgain: "다시 하기",
    attempt: "시도",
    selectAll: "전체 선택",
    startGame: "게임 시작",
    landingDescription: "포켓몬 지식을 테스트해보세요! 실루엣으로 포켓몬을 맞춰보세요. 10번의 시도 안에 최대한 많은 포켓몬을 맞추면 됩니다. 선호하는 세대와 언어를 선택하고 시작하세요.",
    enterName: "이름을 입력하세요",
    highScores: "최고 점수",
    startWithNewName: "다른 이름으로 시작하기",
    generations: {
      1: "1세대",
      2: "2세대",
      3: "3세대",
      4: "4세대",
      5: "5세대",
      6: "6세대",
      7: "7세대",
      8: "8세대",
      9: "9세대"
    }
  }
}; 