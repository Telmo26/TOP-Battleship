import { Gameboard } from "./gameboard.js"

export class Player {
    #gameboard = new Gameboard();

    addShip(x, y, direction, length) {
        this.#gameboard.placeShip(x, y, direction, length);
    }

    get ships() {
        return this.#gameboard.ships
    }
}