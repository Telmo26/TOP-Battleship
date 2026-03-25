import { Game } from "../domain/game.js";
import { createGameboard, hiddenGameboard } from "./gameboard/gameboard.js";
import { setupPage } from "./setupPage/setupPage.js";
import { startPage } from "./startPage/startPage.js";

export const DOMController = new class {
    #game;
    #step = "settings";
    #playerSetup = 0;

    refresh() {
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
        }
    }

    #displaySettings() {
        const content = document.getElementById("content");
        content.innerHTML = ""
        content.classList.add("selection");

        const selector = startPage((player1, player2) => {
            this.#game = new Game(player1, player2);
            this.#step = "setup";
            this.refresh();
        });

        content.appendChild(selector);
    }

    #displaySetup() {
        const setup = (player, content) => {
            if (player.type === "computer") {
                this.#playerSetup += 1;
                this.refresh();
            } else {
                const header = document.createElement("h1");
                header.textContent = `Setting up player ${this.#playerSetup+1}`;

                const button = document.createElement("button");
                button.textContent = "Start";

                const [board, ships] = setupPage(player)

                content.append(header, button, board, ships);
            }
        }

        const content = document.getElementById("content");
        content.innerHTML = "";
        content.classList = ["setup"];

        const player = this.#game.players[this.#playerSetup];
        setup(player, content);

        if (this.#playerSetup === 2) {
            this.#playerSetup = 0;
            this.#step = "game";
        }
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
        const player = this.#game.players[turn];
        const opponent = this.#game.players[nextTurn];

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

        activeDiv.appendChild(createGameboard(player));
        inactiveDiv.appendChild(hiddenGameboard(opponent, (x, y) => {
            if (this.#game.attack(x, y)) {
                this.#game.switchTurn();
                this.refresh();
            }
        }));
    }
}