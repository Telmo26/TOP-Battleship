import { Gameboard } from "./gameboard.js"

export class Player {
    gameboard = new Gameboard();
    #type;

    constructor(type) {
        this.#type = type;
    }

    addShip(x, y, orientation, length) {
        this.gameboard.placeShip(x, y, orientation, length);
    }

    receiveAttack(x, y) {
        return this.gameboard.receiveAttack(x, y);
    }

    hasLost() {
        return this.gameboard.allShipsSunk();
    }

    generateShips() {
        const lengths = [5, 4, 3, 3, 2];
        const orientations = ["right", "down", "left", "up"];

        for (let length of lengths) {
            while (true) {
                const x = Math.floor(Math.random() * 10);
                const y = Math.floor(Math.random() * 10);
                const orientation = orientations[Math.floor((Math.random() * 4))];

                try {
                    this.gameboard.placeShip(x, y, orientation, length);
                    break;
                } catch (e) {
                    continue;
                }
            }
        }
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