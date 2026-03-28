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

    attack(x, y) {
        const victim = this.#turn === 0 ? 1 : 0;
        const player = this.players[victim];
        return player.receiveAttack(x, y);
    }

    placeShip(x, y, direction, length) {
        const player = this.players[this.#turn];
        player.addShip(x, y, direction, length);
    }

    switchTurn() {
        this.#turn = this.#turn === 0 ? 1 : 0;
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