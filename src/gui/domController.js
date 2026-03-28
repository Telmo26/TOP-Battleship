import { Game } from "../domain/game.js";
import { DOMGameboard, hiddenGameboard } from "./domGameboard/domGameboard.js";
import { setupPage } from "./setupPage/setupPage.js";
import { startPage } from "./startPage/startPage.js";

export const DOMController = new class {
    #game;
    #step = "settings";
    #playerIndex = 0;
    #playerBoards = [];
    #winner;

    refresh() {
        if (this.#game && this.#step === "game" && this.#game.isOver() !== null) {
            this.#winner = this.#game.isOver();
            this.#step = "gameOver";
        }

        switch (this.#step) {
            case "settings":
                this.#displaySettings();
                break;
            case "setup":
                this.#displaySetup();
                break;
            case "game":
                this.#displayGame()
                break;
            case "gameOver":
                this.#displayGame();
                this.#gameOver();
                break;
        }
    }

    #displaySettings() {
        const content = document.getElementById("content");
        content.innerHTML = ""
        content.classList = ["selection"];

        const selector = startPage((player1, player2) => {
            this.#game = new Game(player1, player2);
            for (let player of this.#game.players) {
                this.#playerBoards.push(new DOMGameboard(player))
            }
            this.#step = "setup";
            this.refresh();
        });

        content.appendChild(selector);
    }

    #displaySetup() {
        if (this.#playerIndex === 2) {
            this.#playerIndex = 0;
            this.#step = "game";
            return this.refresh();
        }

        const setup = (player, content) => {
            if (player.type === "computer") {
                player.generateShips();
                this.#playerIndex += 1;
                return this.refresh();
            } else {
                const header = document.createElement("h1");
                header.textContent = `Setting up player ${this.#playerIndex+1}`;

                const button = document.createElement("button");
                button.textContent = "Next";

                const playerBoard = this.#playerBoards[this.#playerIndex];

                button.addEventListener("click", (e) => {
                    const ships = document.getElementById("ships");
                    if (ships.children.length === 0) {
                        this.#playerIndex += 1;
                        playerBoard.startGame();
                        this.refresh();
                    } else {
                        alert("Please position every ship on the board");
                    }
                })

                const board = playerBoard.render();
                const ships = setupPage(player);

                content.append(header, button, board, ships);
            }
        }

        const content = document.getElementById("content");
        content.innerHTML = "";
        content.classList = ["setup"];

        const player = this.#game.players[this.#playerIndex];
        return setup(player, content);
    }

    #displayGame() {
        const content = document.getElementById("content");
        content.innerHTML = `
        <div id="left"></div>
        <div id="middle"></div>
        <div id="right"></div>
        `;
        content.classList = ["game"];
        
        const turn = this.#game.turn;
        const nextTurn = (turn + 1) % 2;
        const playerBoard = this.#playerBoards[turn];

        const player = this.#game.players[turn];
        const opponent = this.#game.players[nextTurn];

        if (player.type === "computer") {
            this.#game.computerAttack();
            this.#game.switchTurn();
            return this.refresh();
        }

        const left = document.getElementById("left");
        const middle = document.getElementById("middle");
        const right = document.getElementById("right");

        const turnHeader = document.createElement("h2");
        turnHeader.textContent = `Player ${turn+1}'s turn`;
        middle.appendChild(turnHeader);

        const leftTitle = document.createElement("h2");
        leftTitle.textContent = `Player 1 (${this.#game.players[0].type})`;
        const rightTitle = document.createElement("h2");
        rightTitle.textContent = `Player 2 (${this.#game.players[1].type})`

        left.appendChild(leftTitle);
        right.appendChild(rightTitle);

        const activeDiv = turn === 0 ? left : right;
        const inactiveDiv = turn === 0 ? right : left;

        activeDiv.appendChild(playerBoard.render());
        inactiveDiv.appendChild(hiddenGameboard(opponent, (x, y) => {
            if (this.#game.attack(x, y)) {
                this.#game.switchTurn();
                this.refresh();
            }
        }));
    }

    #gameOver() {
        const content = document.getElementById("content");
        const dialog = document.createElement("dialog");

        const title = document.createElement("h1");
        title.textContent = `Game Over! Player ${this.#winner+1} won!`

        const restart = document.createElement("button");
        restart.textContent = "Restart the game";

        restart.addEventListener("click", (e) => {
            this.#game = undefined;
            this.#step = "settings";
            this.#playerIndex = 0;
            this.#playerBoards = [];
            this.#winner = undefined;
            this.refresh();
        })

        dialog.append(title, restart);

        content.appendChild(dialog);
        dialog.showModal();
    }
}