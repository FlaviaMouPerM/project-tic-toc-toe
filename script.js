// ---------------ter o mínimo possível de código global-----------------------
//como um array dentro de um objeto do Tabuleiro
//jogadores também vão ser armazenados em objetos
//um objeto para controlar o fluxo do jogo.
// const boards = new Array(3);
// for (let i = 0; i < boards.length; i++) {
//   boards[i] = new Array(3).fill('');
// }

// TODO: TODOS OS QUERY SELECTORS VAO PARA O UI CONTROLLER
// const form = document.querySelector(".my-form");
// const subContainer = document.querySelectorAll(".sub-container");
// const newGame = document.querySelector(".new_game");
// const modal = document.querySelector(".modal");
/*--------------------------------------------------------------------------------------------------------------------------------*/
// OBJETO - expor tudo que é necessário
const gameboard = (() => {
  const board = [];
  const rows = 3;
  const colums = 3;

  for (let i = 0; i < rows; i++) {
    board.push([]);
    for (let j = 0; j < colums; j++) {
      board[i].push("");
    }
  }

  // TODO: criar método pra atualizar a board
  function atualizarBoard(row, col, value) {
    board[row][col] = value;
  }
  // TODO: criar método para resetar a board

  function resetBoard() {
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < colums; j++) {
        board[i][j] = "";
      }
    }
  }
  return {
    board,
    atualizarBoard,
    resetBoard,
  };
})();
/*----------------------------------------------------------------------------------------------------------------------------*/
const gameController = (() => {
  // intermediaario
  // EU CONTROLO O JOGO
  const createRound = (() => {
    let marcarFimRodadas = 0;
    const getMarcarFimRodadas = () => marcarFimRodadas;
    const setMarcarFimRodadas = () => marcarFimRodadas++;
    const resetRodadas = () => (marcarFimRodadas = 0);
    return { getMarcarFimRodadas, setMarcarFimRodadas, resetRodadas };
  })();

  let ganhou = false;
  let fimdeJogo = false;
  const players = [];

  function addPlayer(player) {
    players.push(player);
    //console.log(nome)
  }

  function getPlayer(numJogador) {
    const player = players?.[numJogador - 1];
    if (!player) {
      console.error("Erro ao recuperar jogador");
      return;
    }

    return player;
  }

  function rowValidation(token) {
    const ganhouNaLinha = gameboard.board.some((line) =>
      line.every((celula) => celula === token),
    );
    if (ganhouNaLinha) {
      return true;
    }
    return false;
  }

  function columnValidation(token) {
    for (let i = 0; i < 3; i++) {
      // coluna
      let ganhou = true;
      for (let j = 0; j < 3; j++) {
        // linha
        if (gameboard.board[j][i] !== token) {
          ganhou = false;
          break;
        }
      }

      if (ganhou) {
        return (ganhou = true);
      }
      return false;
    }
  }

  function mainDiagonalValidation(token) {
    if (
      gameboard.board[0][0] === token &&
      gameboard.board[1][1] === token &&
      gameboard.board[2][2] === token
    ) {
      return true;
    }
    return false;
  }

  function secundaryDiagonalValidation(token) {
    if (
      gameboard.board[0][2] === token &&
      gameboard.board[1][1] === token &&
      gameboard.board[2][0] === token
    ) {
      return true;
    }
    return false;
  }
  // EU DECIDO QNDO UM JOGADOR VAI JOGAR, QNDO A BOARD VAI ATUALIZAR, ET

  function realizarJogada(row, col) {
    // TODO: recuperar o token do jogador atual
    if (gameboard.board[row][col] !== "" || ganhou || fimdeJogo) {
      return {
        jogadaInvalida: true,
      };
    }

    const player =
      createRound.getMarcarFimRodadas() % 2 === 0 ? players[0] : players[1];
    gameboard.atualizarBoard(row, col, player.token);
    createRound.setMarcarFimRodadas();
    if (
      rowValidation(player.token) ||
      columnValidation(player.token) ||
      mainDiagonalValidation(player.token) ||
      secundaryDiagonalValidation(player.token)
    ) {
      ganhou = true;
    }
    if (createRound.getMarcarFimRodadas() === 9 && !ganhou) {
      fimdeJogo = true; ///erro aqui
    }

    console.log(`eu sou a rodada ${createRound.getMarcarFimRodadas}`);
    return { ganhou, player, players, fimdeJogo, jogadaInvalida: false };
  }

  function resetGame() {
    createRound.resetRodadas();
    ganhou = false;
    fimdeJogo = false;
    gameboard.resetBoard();
  }

  return {
    addPlayer,
    getPlayer,
    getMarcarFimRodadas: createRound.getMarcarFimRodadas,
    realizarJogada,
    resetGame,
  };
})();
/*-----------------------------------------------------------------------------------------------------------------------------------*/
// EU SÓ ATUALIZO O HTML
const displayController = ((board = gameboard, controller = gameController) => {
  const form = document.querySelector(".my-form");
  const subContainers = document.querySelectorAll(".sub-container");
  const newGame = document.querySelector(".new_game");
  const modal = document.querySelector(".modal");
  const reset = document.querySelector(".reset");
  const theme = document.querySelector(".toggle_theme");
  const body = document.body;
  let playerOne;
  let playerOneToken = document.querySelector(".user_one_token");
  let playertwo;
  let playertwoToken = document.querySelector(".user_two_token");
  let gameOver;
  // MÉTODOS DO DOM
  function openModal() {
    modal.showModal();
  }

  //cria os 2 jogadores
  function createPlayers(e) {
    e.preventDefault();

    const players = [
      {
        name: document.getElementById("player_one").value,
        token: "X",
      },
      {
        name: document.getElementById("player_two").value,
        token: "O",
      },
    ];
    //enviar jogadores
    players.forEach((player) => {
      controller.addPlayer(createPlayer(player.name, player.token));
    });

    modal.close();
  }
  //cria e retorna obj dos jogadores
  function createPlayer(name, token) {
    const discordName = "@" + name;
    let reputation = 0; //  vitórias
    const getReputation = () => reputation; // retorna as vitórias do jogador
    const giveReputation = () => reputation++; // função chamada a cada vitória acrescentando +1
    return { discordName, token, getReputation, giveReputation }; //permissões para ser vistas e alteradas fora da função.
  }

  //recebendo as posições da jogada.
  function handleSubContainer(e) {
    const subContainer = e.currentTarget;
    const row = subContainer.dataset.line;
    const column = subContainer.dataset.column;
    const position = subContainer.dataset.position;
    playerOne = document.querySelector(".user_name_one");
    playertwo = document.querySelector(".user_name_two");
    gameOver = document.querySelector(".game_over");
    //console.log(`I´m linha: ${row}, I´m column: ${column}, and I´m position: ${position}`);
    // board.atualizarBoard(row, column, ) - chama isso no controller e ele quem sabe quem é o jogador atual (token)

    const estado = controller.realizarJogada(row, column);

    if (estado.jogadaInvalida === true) return; // nao permit casa ocupada
    if (estado.ganhou === true) {
      // faz alguma coisa
      gameOver.textContent = `Parabéns! O jogador "${estado.player.discordName}" venceu!`;
    }
    if (estado.fimdeJogo === true) {
      gameOver.textContent = `Fim de Jogo! Deu Velha!`;
    }
    // Mostrar na tela
    subContainer.textContent = estado.player.token;
    if (estado.players[0])
      playerOne.textContent = estado.players[0].discordName;
    playerOneToken.textContent = estado.players[0].token;
    if (estado.players[1])
      playertwo.textContent = estado.players[1].discordName;
    playertwoToken.textContent = estado.players[1].token;
  }

  function resetAll() {
    subContainers.forEach((marker) => {
      marker.textContent = "";
    });
    controller.resetGame();
    gameOver.textContent = "";
    form.reset();
    playerOne.textContent = "";
    playertwo.textContent = "";
    playerOneToken.textContent = "";
    playertwoToken.textContent = "";
    board.resetBoard();
  }

  // EVENT LISTENERS
  newGame.addEventListener("click", openModal);
  theme.addEventListener("click", () => {
    body.classList.toggle("dark-mode");
  });
  reset.addEventListener("click", resetAll);
  form.addEventListener("submit", createPlayers);
  subContainers.forEach((subContainer) => {
    subContainer.addEventListener("click", handleSubContainer);
  });
})();
