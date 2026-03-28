import { Gameboard } from "./gameboard.js"

export class Player {
    gameboard = new Gameboard();
    #type;

    constructor(type) {
        this.#type = type;
    }

    addShip(x, y, direction, length) {
        this.gameboard.placeShip(x, y, direction, length);
    }

    receiveAttack(x, y) {
        return this.gameboard.receiveAttack(x, y);
    }

    hasLost() {
        return this.gameboard.allShipsSunk();
    }

    get ships() {
        return this.gameboard.ships
    }

    get type() {
        return this.#type
    }

    get missedShots() {
        return this.gameboard.missedShots
    }

    get successfulShots() {
        return this.gameboard.successfulShots
    }
}