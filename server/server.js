const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
let strikeTimer;
let fastMoneyTimer;

function clearStrikeTimers() {
  clearTimeout(strikeTimer);
  strikeTimer = undefined;
}

function stopFastMoneyTimer() {
  clearInterval(fastMoneyTimer);
  fastMoneyTimer = undefined;
}

const initialFastMoneyParticipantOneAnswers = [
  {
    question: "Name a food people often eat for breakfast",
    options: [
      { text: "EGGS", points: 34 },
      { text: "BACON", points: 22 },
      { text: "CEREAL", points: 18 },
      { text: "TOAST", points: 15 },
      { text: "PANCAKES", points: 11 },
    ],
  },
  {
    question: "Name something people pack for a vacation",
    options: [
      { text: "CLOTHES", points: 31 },
      { text: "TOILETRIES", points: 24 },
      { text: "PHONE", points: 19 },
      { text: "CHARGER", points: 15 },
      { text: "SHOES", points: 11 },
    ],
  },
  {
    question: "Name an animal you might see at a zoo",
    options: [
      { text: "ELEPHANT", points: 28 },
      { text: "LION", points: 25 },
      { text: "MONKEY", points: 21 },
      { text: "GIRAFFE", points: 15 },
      { text: "ZEBRA", points: 11 },
    ],
  },
  {
    question: "Name something people do when they wake up",
    options: [
      { text: "CHECK THEIR PHONE", points: 36 },
      { text: "BRUSH THEIR TEETH", points: 24 },
      { text: "TAKE A SHOWER", points: 18 },
      { text: "GET DRESSED", points: 13 },
      { text: "MAKE COFFEE", points: 9 },
    ],
  },
  {
    question: "Name a popular pizza topping",
    options: [
      { text: "PEPPERONI", points: 42 },
      { text: "CHEESE", points: 23 },
      { text: "MUSHROOMS", points: 14 },
      { text: "SAUSAGE", points: 12 },
      { text: "OLIVES", points: 9 },
    ],
  },
];

function createFastMoneyAnswers() {
  const createParticipantAnswers = () =>
    initialFastMoneyParticipantOneAnswers.map(({ question, options }) => ({
      question,
      options,
      selectedOption: null,
      text: "",
      points: 0,
      answerRevealed: false,
      pointsRevealed: false,
    }));

  return [createParticipantAnswers(), createParticipantAnswers()];
}

function resetFastMoneyAnswerReveals(answers) {
  return answers.map((participantAnswers) =>
    participantAnswers.map((answer) => ({
      ...answer,
      answerRevealed: false,
      pointsRevealed: false,
    })),
  );
}

const initialQuestion = {
  question: "Name a popular ice cream flavor",
  answers: [
    { text: "VANILLA", points: 42 },
    { text: "CHOCOLATE", points: 22 },
    { text: "STRAWBERRY", points: 15 },
    { text: "MINT CHIP", points: 9 },
    { text: "COOKIE DOUGH", points: 7 },
  ],
};

const questionSequence = [
  initialQuestion,
  {
    question: "Name something people do before going to bed",
    answers: [
      { text: "BRUSH TEETH", points: 34 },
      { text: "SET ALARM", points: 22 },
      { text: "READ", points: 17 },
      { text: "CHECK PHONE", points: 9 },
    ],
  },
  {
    question: "Name something you bring to the beach",
    answers: [
      { text: "TOWEL", points: 30 },
      { text: "SUNSCREEN", points: 25 },
      { text: "SWIMSUIT", points: 18 },
      { text: "UMBRELLA", points: 12 },
      { text: "SNACKS", points: 9 },
      { text: "SUNGLASSES", points: 6 },
      { text: "BEACH BALL", points: 4 },
    ],
  },
  {
    question: "Name an animal people keep as a pet",
    answers: [
      { text: "DOG", points: 43 },
      { text: "CAT", points: 32 },
      { text: "FISH", points: 10 },
      { text: "BIRD", points: 7 },
      { text: "HAMSTER", points: 5 },
    ],
  },
  {
    question: "Name something people drink in the morning",
    answers: [
      { text: "COFFEE", points: 45 },
      { text: "WATER", points: 20 },
      { text: "ORANGE JUICE", points: 15 },
      { text: "TEA", points: 10 },
      { text: "MILK", points: 6 },
      { text: "SMOOTHIE", points: 4 },
      { text: "HOT CHOCOLATE", points: 3 },
      { text: "ENERGY DRINK", points: 2 },
    ],
  },
  {
    question: "Name something you might find in a school bag",
    answers: [
      { text: "BOOKS", points: 30 },
      { text: "PENCILS", points: 24 },
      { text: "NOTEBOOK", points: 19 },
      { text: "WATER BOTTLE", points: 9 },
    ],
  },
  {
    question: "Name a reason someone might be late",
    answers: [
      { text: "TRAFFIC", points: 35 },
      { text: "OVERSLEPT", points: 25 },
      { text: "MISSED THE BUS", points: 16 },
      { text: "COULD NOT FIND KEYS", points: 10 },
      { text: "BAD WEATHER", points: 8 },
      { text: "WRONG TIME", points: 6 },
      { text: "PHONE RAN OUT OF BATTERY", points: 4 },
    ],
  },
  {
    question: "Name something people do at a birthday party",
    answers: [
      { text: "EAT CAKE", points: 32 },
      { text: "OPEN GIFTS", points: 24 },
      { text: "SING", points: 18 },
      { text: "DANCE", points: 12 },
      { text: "PLAY GAMES", points: 9 },
    ],
  },
  {
    question: "Name something you might pack for a road trip",
    answers: [
      { text: "SNACKS", points: 29 },
      { text: "CLOTHES", points: 24 },
      { text: "PHONE CHARGER", points: 18 },
      { text: "MUSIC", points: 13 },
      { text: "PILLOW", points: 9 },
      { text: "MAP", points: 7 },
      { text: "CAMERA", points: 5 },
      { text: "JACKET", points: 4 },
    ],
  },
  {
    question: "Name a place people go to relax",
    answers: [
      { text: "BEACH", points: 31 },
      { text: "HOME", points: 24 },
      { text: "SPA", points: 17 },
      { text: "PARK", points: 13 },
    ],
  },
  {
    question: "Name something people use in the kitchen",
    answers: [
      { text: "POTS AND PANS", points: 29 },
      { text: "KNIFE", points: 24 },
      { text: "MIXING BOWL", points: 16 },
      { text: "SPATULA", points: 13 },
      { text: "CUTTING BOARD", points: 10 },
      { text: "BLENDER", points: 8 },
    ],
  },
  {
    question: "Name a sport people play outside",
    answers: [
      { text: "SOCCER", points: 33 },
      { text: "BASKETBALL", points: 25 },
      { text: "BASEBALL", points: 18 },
      { text: "FOOTBALL", points: 12 },
      { text: "TENNIS", points: 7 },
    ],
  },
  {
    question: "Name something you might buy at a supermarket",
    answers: [
      { text: "FRUIT", points: 28 },
      { text: "VEGETABLES", points: 23 },
      { text: "BREAD", points: 18 },
      { text: "MILK", points: 14 },
      { text: "MEAT", points: 10 },
      { text: "SNACKS", points: 7 },
      { text: "CEREAL", points: 5 },
    ],
  },
  {
    question: "Name something people do after work",
    answers: [
      { text: "EAT DINNER", points: 30 },
      { text: "WATCH TV", points: 23 },
      { text: "EXERCISE", points: 17 },
      { text: "COOK", points: 12 },
    ],
  },
  {
    question: "Name a type of weather",
    answers: [
      { text: "SUNNY", points: 32 },
      { text: "RAINY", points: 26 },
      { text: "CLOUDY", points: 17 },
      { text: "SNOWY", points: 12 },
      { text: "WINDY", points: 8 },
      { text: "STORMY", points: 5 },
      { text: "FOGGY", points: 4 },
      { text: "HAIL", points: 3 },
    ],
  },
  {
    question: "Name something people keep in a bathroom",
    answers: [
      { text: "TOOTHBRUSH", points: 27 },
      { text: "TOWELS", points: 24 },
      { text: "SOAP", points: 21 },
      { text: "SHAMPOO", points: 14 },
      { text: "TOILET PAPER", points: 9 },
    ],
  },
  {
    question: "Name a holiday people celebrate",
    answers: [
      { text: "CHRISTMAS", points: 36 },
      { text: "THANKSGIVING", points: 21 },
      { text: "HALLOWEEN", points: 17 },
      { text: "NEW YEAR'S", points: 12 },
      { text: "INDEPENDENCE DAY", points: 8 },
      { text: "EASTER", points: 6 },
      { text: "VALENTINE'S DAY", points: 4 },
    ],
  },
  {
    question: "Name something you might find at a playground",
    answers: [
      { text: "SWING", points: 31 },
      { text: "SLIDE", points: 27 },
      { text: "MONKEY BARS", points: 16 },
      { text: "SEESAW", points: 12 },
      { text: "SAND", points: 8 },
      { text: "BENCH", points: 6 },
    ],
  },
  {
    question: "Name a subject taught in school",
    answers: [
      { text: "MATH", points: 34 },
      { text: "ENGLISH", points: 24 },
      { text: "SCIENCE", points: 20 },
      { text: "HISTORY", points: 11 },
      { text: "ART", points: 7 },
    ],
  },
  {
    question: "Name something you might see at a fair",
    answers: [
      { text: "RIDES", points: 30 },
      { text: "FOOD", points: 25 },
      { text: "GAMES", points: 19 },
      { text: "ANIMALS", points: 12 },
      { text: "CLOWNS", points: 8 },
      { text: "FERRIS WHEEL", points: 6 },
      { text: "TICKET", points: 4 },
      { text: "PETTING ZOO", points: 3 },
    ],
  },
];

let gameState = {
  screenState: "intro", // "intro" or "board"
  questions: questionSequence,
  currentQuestionIndex: 0,
  question: initialQuestion.question,
  answers: initialQuestion.answers.map((answer) => ({
    ...answer,
    revealed: false,
    pointsAwarded: false,
  })),
  currentScore: 0,
  pointMultiplier: 1,
  team1Score: 0,
  team2Score: 0,
  strikes: 0,
  strikesVisible: false,
  playerAudioEnabled: true,
  fastMoney: {
    active: false,
    visible: false,
    boardVisible: false,
    awaitingSecondParticipant: false,
    currentParticipant: 0,
    remaining: 20,
    answers: createFastMoneyAnswers(),
  },
};

function runFastMoneyTimer() {
  fastMoneyTimer = setInterval(() => {
    gameState.fastMoney.remaining = Math.max(
      0,
      gameState.fastMoney.remaining - 1,
    );
    if (gameState.fastMoney.remaining === 10) {
      io.emit("play-sound", "fast-money-countdown");
    }
    if (gameState.fastMoney.remaining === 0) {
      gameState.fastMoney.active = false;
      stopFastMoneyTimer();
      if (gameState.fastMoney.currentParticipant === 0) {
        gameState.fastMoney.currentParticipant = 1;
        gameState.fastMoney.awaitingSecondParticipant = true;
      }
    }
    io.emit("update-game", gameState);
  }, 1000);
}

io.on("connection", (socket) => {
  socket.emit("update-game", gameState);

  socket.on("set-screen", (screenName) => {
    if (!["intro", "board", "fast-money"].includes(screenName)) return;
    if (screenName === "fast-money") {
      gameState.pointMultiplier = 1;
      gameState.fastMoney.visible = true;
      gameState.fastMoney.boardVisible = false;
    } else {
      stopFastMoneyTimer();
      gameState.fastMoney.active = false;
      gameState.fastMoney.visible = false;
      gameState.fastMoney.boardVisible = false;
      gameState.fastMoney.awaitingSecondParticipant = false;
    }
    gameState.screenState = screenName;
    io.emit("update-game", gameState);
  });

  socket.on("set-player-audio", (enabled) => {
    if (typeof enabled !== "boolean") return;
    gameState.playerAudioEnabled = enabled;
    io.emit("update-game", gameState);
  });

  socket.on("trigger-duplicate-answer", () => {
    io.emit("play-sound", "duplicate");
  });

  socket.on("trigger-clap", () => {
    io.emit("play-sound", "clap");
  });

  socket.on("start-fast-money", () => {
    stopFastMoneyTimer();
    gameState.pointMultiplier = 1;
    gameState.fastMoney = {
      active: true,
      visible: true,
      boardVisible: false,
      awaitingSecondParticipant: false,
      currentParticipant: 0,
      remaining: 20,
      answers: resetFastMoneyAnswerReveals(gameState.fastMoney.answers),
    };
    gameState.screenState = "fast-money";
    io.emit("update-game", gameState);
    runFastMoneyTimer();
  });

  socket.on("start-fast-money-second", () => {
    if (
      !gameState.fastMoney.awaitingSecondParticipant ||
      gameState.screenState !== "fast-money"
    )
      return;

    gameState.fastMoney.awaitingSecondParticipant = false;
    gameState.fastMoney.active = true;
    gameState.fastMoney.remaining = 25;
    io.emit("update-game", gameState);
    runFastMoneyTimer();
  });

  socket.on("toggle-fast-money-board", () => {
    if (gameState.screenState !== "fast-money") return;
    gameState.fastMoney.boardVisible = !gameState.fastMoney.boardVisible;
    io.emit("update-game", gameState);
  });

  socket.on(
    "update-fast-money-answer",
    ({ participant, index, field, value } = {}) => {
      if (
        !Number.isInteger(participant) ||
        participant < 0 ||
        participant >= gameState.fastMoney.answers.length ||
        !Number.isInteger(index) ||
        index < 0 ||
        index >= gameState.fastMoney.answers[participant].length ||
        !["question", "text"].includes(field)
      ) {
        return;
      }

      if (typeof value !== "string") return;
      const updatedValue = value.slice(0, 120);
      if (field === "question") {
        gameState.fastMoney.answers.forEach((participantAnswers) => {
          participantAnswers[index].question = updatedValue;
        });
      } else {
        const answer = gameState.fastMoney.answers[participant][index];
        answer.text = updatedValue;
        answer.points = 0;
        answer.selectedOption = null;
      }
      io.emit("update-game", gameState);
    },
  );

  socket.on(
    "select-fast-money-answer",
    ({ participant, index, optionIndex } = {}) => {
      if (
        !Number.isInteger(participant) ||
        participant < 0 ||
        participant >= gameState.fastMoney.answers.length ||
        !Number.isInteger(index) ||
        index < 0 ||
        index >= gameState.fastMoney.answers[participant].length
      ) {
        return;
      }

      const answer = gameState.fastMoney.answers[participant][index];
      if (optionIndex === "") {
        answer.selectedOption = null;
        answer.text = "";
        answer.points = 0;
      } else {
        const selectedIndex = Number(optionIndex);
        if (
          !Number.isInteger(selectedIndex) ||
          selectedIndex < 0 ||
          selectedIndex >= answer.options.length
        ) {
          return;
        }
        const selectedAnswer = answer.options[selectedIndex];
        answer.selectedOption = selectedIndex;
        answer.text = selectedAnswer.text;
        answer.points = selectedAnswer.points;
      }
      io.emit("update-game", gameState);
    },
  );

  socket.on(
    "toggle-fast-money-answer-field",
    ({ participant, index, field } = {}) => {
      if (
        !Number.isInteger(participant) ||
        participant < 0 ||
        participant >= gameState.fastMoney.answers.length ||
        !Number.isInteger(index) ||
        index < 0 ||
        index >= gameState.fastMoney.answers[participant].length ||
        !["answer", "points"].includes(field)
      ) {
        return;
      }

      const answer = gameState.fastMoney.answers[participant][index];
      const revealField = `${field}Revealed`;
      answer[revealField] = !answer[revealField];
      if (answer[revealField]) {
        io.emit("play-sound", "reveal");
      }
      io.emit("update-game", gameState);
    },
  );

  socket.on("end-fast-money", () => {
    stopFastMoneyTimer();
    gameState.pointMultiplier = 1;
    gameState.fastMoney.active = false;
    gameState.fastMoney.visible = false;
    gameState.fastMoney.boardVisible = false;
    gameState.fastMoney.awaitingSecondParticipant = false;
    gameState.screenState = "board";
    io.emit("update-game", gameState);
  });

  socket.on("add-question", (payload) => {
    const question = payload?.question?.trim();
    const answers = payload?.answers;

    if (
      !question ||
      !Array.isArray(answers) ||
      answers.length === 0 ||
      answers.length > 10 ||
      answers.some(
        (answer) =>
          typeof answer?.text !== "string" ||
          !answer.text.trim() ||
          !Number.isInteger(answer.points) ||
          answer.points < 0,
      )
    ) {
      socket.emit(
        "question-error",
        "Enter a question and 1 to 10 answers, each with a whole-number point value of 0 or more.",
      );
      return;
    }

    gameState.questions.push({
      question,
      answers: answers.map((answer) => ({
        text: answer.text.trim(),
        points: answer.points,
      })),
    });
    io.emit("update-game", gameState);
  });

  socket.on("show-question", (index) => {
    if (
      !Number.isInteger(index) ||
      index < 0 ||
      index >= gameState.questions.length
    )
      return;

    clearStrikeTimers();
    const selectedQuestion = gameState.questions[index];
    gameState.currentQuestionIndex = index;
    stopFastMoneyTimer();
    gameState.fastMoney.active = false;
    gameState.fastMoney.visible = false;
    gameState.fastMoney.boardVisible = false;
    gameState.fastMoney.awaitingSecondParticipant = false;
    gameState.question = selectedQuestion.question;
    gameState.pointMultiplier = 1;
    gameState.answers = selectedQuestion.answers.map((answer) => ({
      text: answer.text.trim(),
      points: answer.points,
      awardedPoints: 0,
      revealed: false,
      pointsAwarded: false,
    }));
    gameState.strikes = 0;
    gameState.strikesVisible = false;
    gameState.screenState = "board";
    gameState.pointMultiplier = 1;
    io.emit("update-game", gameState);
  });

  socket.on("delete-question", (index) => {
    if (
      !Number.isInteger(index) ||
      index < 0 ||
      index >= gameState.questions.length
    )
      return;

    gameState.questions.splice(index, 1);

    if (gameState.questions.length === 0) {
      clearStrikeTimers();
      gameState.currentQuestionIndex = -1;
      gameState.question = "";
      gameState.answers = [];
      gameState.strikes = 0;
      gameState.strikesVisible = false;
      gameState.pointMultiplier = 1;
    } else if (index === gameState.currentQuestionIndex) {
      clearStrikeTimers();
      const nextIndex = Math.min(index, gameState.questions.length - 1);
      const selectedQuestion = gameState.questions[nextIndex];
      gameState.currentQuestionIndex = nextIndex;
      gameState.question = selectedQuestion.question;
      gameState.answers = selectedQuestion.answers.map((answer) => ({
        ...answer,
        awardedPoints: 0,
        revealed: false,
        pointsAwarded: false,
      }));
      gameState.strikes = 0;
      gameState.strikesVisible = false;
      gameState.screenState = "board";
      gameState.pointMultiplier = 1;
    } else if (index < gameState.currentQuestionIndex) {
      gameState.currentQuestionIndex -= 1;
    }

    io.emit("update-game", gameState);
  });

  socket.on("set-point-multiplier", (multiplier) => {
    if (gameState.screenState !== "board") return;
    if (![1, 2, 3].includes(multiplier)) return;
    gameState.pointMultiplier = multiplier;
    io.emit("update-game", gameState);
  });

  socket.on("reveal-answer", (index) => {
    if (gameState.screenState !== "board") return;
    if (
      !Number.isInteger(index) ||
      index < 0 ||
      index >= gameState.answers.length
    )
      return;

    const answer = gameState.answers[index];
    if (answer.revealed) return;

    answer.revealed = true;
    answer.pointsAwarded = true;
    answer.awardedPoints = answer.points * gameState.pointMultiplier;
    gameState.currentScore += answer.awardedPoints;
    io.emit("play-sound", "correct");
    io.emit("update-game", gameState);
  });

  socket.on("reveal-answer-only", (index) => {
    if (gameState.screenState !== "board") return;
    if (
      !Number.isInteger(index) ||
      index < 0 ||
      index >= gameState.answers.length
    )
      return;

    const answer = gameState.answers[index];
    if (answer.revealed) return;

    answer.revealed = true;
    answer.pointsAwarded = false;
    answer.awardedPoints = 0;
    io.emit("play-sound", "reveal");
    io.emit("update-game", gameState);
  });

  socket.on("hide-answer", (index) => {
    if (gameState.screenState !== "board") return;
    if (
      !Number.isInteger(index) ||
      index < 0 ||
      index >= gameState.answers.length
    )
      return;

    const answer = gameState.answers[index];
    if (!answer.revealed) return;

    answer.revealed = false;
    if (answer.pointsAwarded) {
      gameState.currentScore = Math.max(
        0,
        gameState.currentScore - (answer.awardedPoints || answer.points),
      );
      answer.pointsAwarded = false;
      answer.awardedPoints = 0;
    }
    io.emit("update-game", gameState);
  });

  socket.on("clear-answers", () => {
    if (gameState.screenState !== "board") return;
    gameState.answers.forEach((answer) => {
      answer.revealed = false;
      answer.pointsAwarded = false;
      answer.awardedPoints = 0;
    });
    gameState.currentScore = 0;
    gameState.pointMultiplier = 1;
    io.emit("update-game", gameState);
  });

  socket.on("trigger-strike", () => {
    gameState.strikes = gameState.strikes >= 3 ? 1 : gameState.strikes + 1;
    gameState.strikesVisible = true;
    io.emit("play-sound", "wrong");
    io.emit("update-game", gameState);

    clearStrikeTimers();
    strikeTimer = setTimeout(() => {
      strikeTimer = undefined;
      gameState.strikesVisible = false;
      io.emit("update-game", gameState);
    }, 3000);
  });

  socket.on("clear-strikes", () => {
    clearStrikeTimers();
    gameState.strikes = 0;
    gameState.strikesVisible = false;
    io.emit("update-game", gameState);
  });

  socket.on("award-points", (team) => {
    if (team === 1) gameState.team1Score += gameState.currentScore;
    if (team === 2) gameState.team2Score += gameState.currentScore;
    gameState.currentScore = 0;
    gameState.pointMultiplier = 1;
    io.emit("update-game", gameState);
  });
});

const port = process.env.PORT || 3001;
server.listen(port, "0.0.0.0", () => {
  console.log(`Game Server running on port ${port}`);
});
