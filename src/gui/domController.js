import { Game } from "../domain/game.js";
import { DOMGameboard, hiddenGameboard } from "./domGameboard/domGameboard.js";
import { setupPage } from "./setupPage/setupPage.js";
import { startPage } from "./startPage/startPage.js";

import "./style.css";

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

        const title = document.createElement("h1");
        title.textContent = "Play Battleship !"

        content.append(title, selector);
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

                const playerBoard = this.#playerBoards[this.#playerIndex];
                playerBoard.generateShips();

                this.#playerIndex += 1;
                return this.refresh();
            } else {
                const container = document.createElement("div");
                container.id = "setup-container"

                const header = document.createElement("h1");
                header.textContent = `Setting up player ${this.#playerIndex+1}`;

                const button = document.createElement("button");
                button.textContent = "Start Game!";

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

                const helpMessage = document.createElement("p");
                helpMessage.textContent = "TIP! You can click on a ship and press R to rotate it";

                container.append(header, button, board, ships, helpMessage);
                content.appendChild(container);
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
        content.innerHTML = "";

        const gameContainer = document.createElement("div")
        gameContainer.id = "game-container";

        content.appendChild(gameContainer);
        
        const turn = this.#game.turn;
        const nextTurn = 1 - turn;
        const playerBoard = this.#playerBoards[turn];
        const opponentBoard = this.#playerBoards[nextTurn];

        const player = this.#game.players[turn];

        if (player.type === "computer") {
            this.#game.computerAttack();
            this.#game.switchTurn();
            return this.refresh();
        }

        const leftTitle = document.createElement("h2");
        leftTitle.textContent = `Player 1 (${this.#game.players[0].type})`;
        const rightTitle = document.createElement("h2");
        rightTitle.textContent = `Player 2 (${this.#game.players[1].type})`

        gameContainer.appendChild(leftTitle);
        gameContainer.appendChild(rightTitle);

        const activeBoard = playerBoard.render();
        const inactiveBoard = opponentBoard.renderHidden((x, y) => {
            if (this.#game.attack(x, y)) {
                this.#switchTurn();
            }
        });

        if (turn === 0) gameContainer.append(activeBoard, inactiveBoard)
        else gameContainer.append(inactiveBoard, activeBoard)
    }

    #switchTurn() {
        const previousTurn = this.#game.turn;
        this.#game.switchTurn();
        const nextTurn = this.#game.turn;

        const currentPlayerBoard = this.#playerBoards[previousTurn];
        const nextPlayerBoard = this.#playerBoards[nextTurn];
        const gameContainer = document.getElementById('game-container');

        gameContainer.replaceChild(currentPlayerBoard.renderHidden((x, y) => {}), gameContainer.children[2 + previousTurn]);
        gameContainer.replaceChild(nextPlayerBoard.renderHidden((x, y) => {}), gameContainer.children[2 + nextTurn]);

        const nextPlayer = this.#game.players[nextTurn];

        if (nextPlayer.type === "computer") {
            return this.refresh();
        }

        const content = document.getElementById("content");

        const dialog = document.createElement("dialog");
        dialog.id = "player-change";

        const title = document.createElement("h1");
        title.textContent = `It is now player ${nextTurn+1}'s turn`;

        const switchButton = document.createElement("button");
        switchButton.textContent = "Next Turn";

        switchButton.addEventListener('click', () => {
            dialog.close();
            this.refresh();
        })
        
        dialog.append(title, switchButton)
        content.appendChild(dialog);

        dialog.showModal();
    }

    #gameOver() {
        const content = document.getElementById("content");
        const dialog = document.createElement("dialog");

        const title = document.createElement("h1");
        title.textContent = `Game Over! Player ${this.#winner+1} won!`

        const restart = document.createElement("button");
        restart.textContent = "Restart the game";

        restart.addEventListener("click", () => {
            location.reload();
        })

        dialog.append(title, restart);

        content.appendChild(dialog);
        dialog.showModal();
    }
}