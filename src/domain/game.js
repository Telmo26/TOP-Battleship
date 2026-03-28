import { Player } from "./player.js"

export class Game {    
    players = [];
    #turn = 0;

    constructor(player1, player2) {
        if (player1 !== "human" && player1 !== "computer" ||
            player2 !== "human" && player2 !== "computer"
        ) {
            throw new TypeError("Incorrect player type on creation")
        }

        this.players.push(new Player(player1), new Player(player2));
    }

    computerAttack() {
        let x = Math.floor(Math.random() * 10);
        let y = Math.floor(Math.random() * 10);
        while (!this.attack(x, y)) {
            x = Math.floor(Math.random() * 10);
            y = Math.floor(Math.random() * 10);
        }
    }

    attack(x, y) {
        const victim = 1 - this.#turn;
        const player = this.players[victim];
        return player.receiveAttack(x, y);
    }

    placeShip(x, y, orientation, length) {
        const player = this.players[this.#turn];
        player.addShip(x, y, orientation, length);
    }

    switchTurn() {
        this.#turn = 1 - this.#turn;
    }

    isOver() {
        if (this.players[0].hasLost()) {
            return 1
        } else if (this.players[1].hasLost()) {
            return 0
        } else {
            return null
        }
    }

    get turn() {
        return this.#turn
    }
}