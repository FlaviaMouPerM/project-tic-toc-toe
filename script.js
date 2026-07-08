// ---------------ter o mínimo possível de código global-----------------------
//como um array dentro de um objeto do Tabuleiro
//jogadores também vão ser armazenados em objetos
//um objeto para controlar o fluxo do jogo.
// const boards = new Array(3);
// for (let i = 0; i < boards.length; i++) {
//   boards[i] = new Array(3).fill('');
// }
const subContainer = document.querySelectorAll(".sub-container");
const board = [];

console.log("board", board);
function gameboard() {
  //criando tabuleiro
  const rows = 3;
  const colums = 3;

  for (let i = 0; i < rows; i++) {
    board.push([]);
    for (let j = 0; j < colums; j++) {
      board[i].push("");
    }
  }
  board[0][1] = "X";
  console.table(board);
}
gameboard();

function createPlayer(name) {
  // criando jogador
  const discordName = "@" + name;
  let reputation = 0; //  vitórias
  const getReputation = () => reputation; // retorna as vitórias do jogador
  const giveReputation = () => reputation++; // função chamada a cada vitória acrescentando +1
  return { discordName, getReputation, giveReputation }; //permissões para ser vistas e alteradas fora da função.
}

function gameController(jogadorUm, jogadorDois) {
  // controle do jogo

  let marcarFimRodadas = 9;
  
  const playerOne = createPlayer(jogadorUm);
  const playertwo = createPlayer(jogadorDois);

  const players = [
    // crio um array de objetos
    {
      name: playerOne,
      token: "X",
    },
    {
      name: playertwo,
      token: "O",
    },
  ];
 const getMarcarFimRodadas = () => marcarFimRodadas;
 const setMarcarFimRodadas = () => marcarFimRodadas--;
  const getPlayerOne = () => players[0];
  const getPlayerTwo = () => players[1];
  return {
    jogadorOne: getPlayerOne,
    jogadorTwo: getPlayerTwo,
    setMarcarFimRodadas,
    getMarcarFimRodadas,
  };
}
const controledoJogo = gameController("Ana", "Mariana");

subContainer.forEach((subContainer) => {
  subContainer.addEventListener("click", () => {
    const line = subContainer.dataset.line;
    const column = subContainer.dataset.column;
    const position = subContainer.dataset.position;
  
    const playerOne = controledoJogo.jogadorOne();
    const playerTwo = controledoJogo.jogadorTwo();

    const playerOneDiscord = playerOne.name.discordName;
    const playerOneToken = playerOne.token;
   
    const playerTwoDiscord = playerTwo.name.discordName;
    const playerTwoToken = playerTwo.token;

    if (controledoJogo.getMarcarFimRodadas() % 2 !== 0) {
      
      console.log(`Vez de: ${playerOneDiscord}`);

      board[line][column] = playerOne.token;

      subContainer.textContent = playerOneToken;
    
      verification(playerOne.token);

      controledoJogo.setMarcarFimRodadas();
      
    } else{
     
      console.log(`Vez de: ${playerTwoDiscord}`);

      board[line][column] = playerTwo.token;
      subContainer.textContent = playerTwoToken;

      verification(playerTwoToken);
      controledoJogo.setMarcarFimRodadas();
    }
     if(controledoJogo.getMarcarFimRodadas() === 0){
      // fim do jogo
     }

  });
});

function verification(token) {
  const ganhouNaLinha = board.some((line) =>
    line.every((celula) => celula === token),
  );
  if (ganhouNaLinha) return console.log(`o token ${token}, ganhou***********`);

  for (let i = 0; i < 3; i++) {
    // coluna
    let ganhou = true;
    for (let j = 0; j < 3; j++) {
      // linha
      if (board[j][i] !== token) {
        ganhou = false;
        break;
      }
    }

    if (ganhou) {
      console.log(`o token ${token} ganhou ----------------`);
      return;
    }
  }

  // se eu chegar aqui, é pq nao ganhou

  if (board[0][0] === token && board[1][1] === token && board[2][2] === token) {
    console.log(`o token ${token}, ganhou`);
    return;
  }
  if (board[0][2] === token && board[1][1] === token && board[2][0] === token) {
    console.log(`o token ${token}, ganhou`);
    return;
  }
  return false;
}

