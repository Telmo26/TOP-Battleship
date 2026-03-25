export class Ship {
    #x;
    #y;
    #direction;
    #length;
    #hits;
    #sunk;

    constructor(x, y, direction, length) {
        this.#x = x;
        this.#y = y;
        this.#direction = direction;
        this.#length = length;
        this.#hits = 0;this.#sunk = false;
    }

    hit() {
        if (!this.#sunk) {
            this.#hits += 1;
            if (this.#hits === this.#length) this.#sunk = true
        }
    }

    isSunk() {
        return this.#sunk
    }

    endCoordinates() {
        let offset;
        const size = this.#length - 1;
        switch (this.#direction) {
            case "right": 
                offset = [size, 0];
                break;
            case "left":
                offset = [-size, 0];
                break;
            case "up":
                offset = [0, -size];
                break;
            case "down":
                offset = [0, size];
                break;
        }

        return [this.#x + offset[0], this.#y + offset[1]];
    }

    get hits() {
        return this.#hits
    }

    get length() {
        return this.#length
    }

    get x() {
        return this.#x
    }

    get y() {
        return this.#y
    }

    get direction() {
        return this.#direction
    }
}