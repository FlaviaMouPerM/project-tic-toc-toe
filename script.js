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

  return { board, atualizarBoard };
})();
/*----------------------------------------------------------------------------------------------------------------------------*/
const gameController = (() => {
  // intermediaario
  // EU CONTROLO O JOGO
  let marcarFimRodadas = 1;
  const getMarcarFimRodadas = () => marcarFimRodadas;
  const setMarcarFimRodadas = () => marcarFimRodadas++;
  let ganhou = false;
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
        console.log(`Congratulations, you won!`);
        return;
      }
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
    if (gameboard.board[row][col] !== "") {
      ganhou = false;
    }

    const player = getMarcarFimRodadas() % 2 !== 0 ? players[0] : players[1];
    gameboard.atualizarBoard(row, col, player.token);
    setMarcarFimRodadas();
    if (
      rowValidation(player.token) ||
      columnValidation(player.token) ||
      mainDiagonalValidation(player.token) ||
      secundaryDiagonalValidation(player.token)
    ) {
      ganhou = true;
    }

    return { ganhou, player };
  }

  return {
    addPlayer,
    getPlayer,
    setMarcarFimRodadas,
    getMarcarFimRodadas,
    realizarJogada,
  };
})();
/*-----------------------------------------------------------------------------------------------------------------------------------*/
// EU SÓ ATUALIZO O HTML
const displayController = ((board = gameboard, controller = gameController) => {
  const form = document.querySelector(".my-form");
  const subContainers = document.querySelectorAll(".sub-container");
  const newGame = document.querySelector(".new_game");
  const modal = document.querySelector(".modal");

  // MÉTODOS DO DOM
  function openModal() {
    modal.showModal();
  }

  //cria os 2 jogadores
  function createPlayers(e) {
    e.preventDefault();
    //dados do input salvo na variavel

    //auxiliar p recuperar os dados do usuário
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
    const playerOne = document.querySelector(".user_name_one");
    const playertwo = document.querySelector(".user_name_two");
    const gameOver = document.querySelector(".game_over");
    //console.log(`I´m linha: ${row}, I´m column: ${column}, and I´m position: ${position}`);
    // board.atualizarBoard(row, column, ) - chama isso no controller e ele quem sabe quem é o jogador atual (token)

    const estado = controller.realizarJogada(row, column);

    if (estado.ganhou === true) {
      // faz alguma coisa
      // estado.linha estado.coluna
      setTimeout(() => {
        gameOver.textContent = `Parabéns! O jogador "${estado.player.discordName}" venceu!`;
      }, 100);
    }
    // Mostrar na tela
    subContainer.textContent = estado.player.token;
    playerOne.textContent = controller.players[0].discordName; // os nomes Não estao aparecendo na tela
    playertwo.textContent = controller.players[1].discordName;
  }

  // EVENT LISTENERS
  newGame.addEventListener("click", openModal);
  form.addEventListener("submit", createPlayers);
  subContainers.forEach((subContainer) => {
    subContainer.addEventListener("click", handleSubContainer);
  });

  // clicar no reset limpar tudo
  // quando termna o jogo e ninguem ganha nao mostra game over
})();
