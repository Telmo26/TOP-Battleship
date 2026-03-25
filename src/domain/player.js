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

    get ships() {
        return this.gameboard.ships
    }

    get type() {
        return this.#type
    }

    get shots() {
        const successfulShots = this.gameboard.successfulShots.map((shot) => ({
            success: true,
            x: shot[0],
            y: shot[1]
        }));
        const missedShots = this.gameboard.missedShots.map((shot) => ({
            success: false,
            x: shot[0],
            y: shot[1]
        }));

        return successfulShots.concat(missedShots);
    }
}