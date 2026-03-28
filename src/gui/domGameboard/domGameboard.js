import { Player } from "../../domain/player.js"
import { Ship } from "../../domain/ship.js";
import "./style.css"

export class DOMGameboard {
    #pendingShips = new Map();
    #player;

    constructor(player) {
        if (! (player instanceof Player) ) throw new TypeError("A player is needed to build the gameboard")

        this.#player = player;
    }

    startGame() {
        for (let boat of this.#pendingShips.values()) {
            if (boat) {
                const x = Number(boat.dataset.x);
                const y = Number(boat.dataset.y);
                const orientation = boat.dataset.orientation;
                const length = boat.dataset.length;
                this.#player.addShip(x, y, orientation, length);
            }
        }
    }

    render() {
        const gameboard = document.createElement("div");
        gameboard.classList.add("gameboard");

        console.log(this.#pendingShips);
        console.log(this.#player.ships);

        for (let ship of this.#player.ships) {
            const x = ship.x;
            const y = ship.y;

            let shipDiv = this.#pendingShips.get(x * 10 + y);
            
            const [_, gridArea] = computePosition(ship);
            shipDiv.style.gridArea = gridArea;

            if (ship.isSunk()) {
                shipDiv.classList.add("sunk");
            }

            gameboard.appendChild(shipDiv);
        }

        for (let shot of this.#player.missedShots) {
            gameboard.appendChild(marker(shot, "grey"));
        }

        for (let shot of this.#player.successfulShots) {
            gameboard.appendChild(marker(shot, "red"));
        }

        gameboard.addEventListener("drop", (e) => {
            e.preventDefault();
            const data = JSON.parse(e.dataTransfer.getData("text/plain"));
            const el = document.getElementById(data.id);

            const size = gameboard.offsetWidth;

            let x = Math.round((e.offsetX - data.startX) / size * 10);
            let y = Math.round((e.offsetY - data.startY) / size * 10);

            const orientation = el.dataset.orientation;
            const length = Number(el.dataset.length);

            if (orientation === "left") x += length - 1;
            if (orientation === "up") y += length - 1;

            el.dataset.x = x.toString();
            el.dataset.y = y.toString();

            console.log(x, y);

            const newShip = new Ship(x, y, orientation, length);
            const [valid, gridArea] = computePosition(newShip);

            const shipOverlap = [...this.#pendingShips.values()].some((ship) => ship.id !== el.id ? overlap(ship, el) : false);

            if (valid && !shipOverlap) {
                el.style.gridArea = gridArea;

                for (let [key, value] of this.#pendingShips.entries()) {
                    if (value === el) {
                        this.#pendingShips.delete(key);
                        break;
                    }
                }
                this.#pendingShips.set(x * 10 + y, el);
                gameboard.appendChild(el);
            } 

            console.log(this.#pendingShips);
        })

        document.addEventListener("keydown", (e) => {
            if (e.key.toLowerCase() !== "r") return;
            const selectedShip = document.querySelector(".selected");
            if (!selectedShip) return;

            const x = Number(selectedShip.dataset.x);
            const y = Number(selectedShip.dataset.y);
            const orientation = selectedShip.dataset.orientation;
            const length = Number(selectedShip.dataset.length);

            const newOrientation = rotate(selectedShip);
            const ship = new Ship(x, y, newOrientation, length);

            const shipOverlap = [...this.#pendingShips.values()].some((ship) => ship.id !== selectedShip.id ? overlap(ship, selectedShip) : false); 

            const [validPosition, gridArea] = computePosition(ship);

            if (validPosition && !shipOverlap) {
                selectedShip.style.gridArea = gridArea;
                selectedShip.dataset.orientation = newOrientation; 

                for (let [key, value] of this.#pendingShips.entries()) {
                    if (value === selectedShip) {
                        this.#pendingShips.delete(key);
                        break;
                    }
                }
                this.#pendingShips.set(x * 10 + y, selectedShip);

                this.#pendingShips[10*x + y] = selectedShip;
            } else {
                selectedShip.dataset.orientation = orientation;
            };
        });

        gameboard.addEventListener("dragover", (e) => e.preventDefault());

        return gameboard;
    }

    renderHidden(clickCallback) {
        const gameboard = document.createElement("div");
        gameboard.classList.add("gameboard");

        gameboard.addEventListener("click", (e) => {
            const tileSize = gameboard.clientHeight / 10;

            const x = Math.floor(e.offsetX / tileSize);
            const y = Math.floor(e.offsetY / tileSize);

            clickCallback(x, y);
        })

        for (let ship of this.#player.ships) {
            if (ship.isSunk()) {
                const x = ship.x;
                const y = ship.y;

                let shipDiv = this.#pendingShips[x * 10 + y];
                shipDiv.classList.add("sunk");

                const [_, gridArea] = computePosition(ship);
                shipDiv.style.gridArea = gridArea;

                gameboard.appendChild(shipDiv);
            }
        }
        
        for (let shot of this.#player.missedShots) {
            gameboard.appendChild(marker(shot, "grey"));
        }

        for (let shot of this.#player.successfulShots) {
            gameboard.appendChild(marker(shot, "red"));
        }

        return gameboard;
    }

    generateShips() {
        for (let ship of this.#player.ships) {
            const x = ship.x;
            const y = ship.y;

            let shipDiv = this.#pendingShips[x * 10 + y];
            if (!shipDiv) {
                shipDiv = document.createElement("div");
                switch (ship.length) {
                    case 5: 
                        shipDiv.classList.add("ship", "carrier");
                        break;
                    case 4:
                        shipDiv.classList.add("ship", "battleship");
                        break;
                    case 3:
                        shipDiv.classList.add("ship", "destroyer");
                        break;
                    case 2:
                        shipDiv.classList.add("ship", "patrol-boat");
                        break;
                };
                shipDiv.dataset.orientation = ship.orientation;
                this.#pendingShips[x * 10 + y] = shipDiv;
            }

            const [_, gridArea] = computePosition(ship);
            shipDiv.style.gridArea = gridArea;
        }
    }
}

function computePosition(ship) {
    const endCoordinates = ship.endCoordinates();

    const startX = Math.min(ship.x, endCoordinates[0])+1;
    const endX = Math.max(ship.x, endCoordinates[0])+2;

    const startY = Math.min(ship.y, endCoordinates[1])+1;
    const endY = Math.max(ship.y, endCoordinates[1])+2;

    if (startX < 1 || startY < 1 || startX > 11 || startY > 11 ||
        endX < 1 || endY < 1 || endX > 11 || endY > 11) 
    {   
        return [false, null];
    }

    return [true, `${startY} / ${startX} / ${endY} / ${endX}`];
}

function rotate(ship) {
    const orientation = ship.dataset.orientation;
    if (orientation) {
        let newOrientation;
        switch (orientation) {
            case "right":
                newOrientation = "down";
                break;
            case "down":
                newOrientation = "left";
                break;
            case "left":
                newOrientation = "up";
                break;
            case "up":
                newOrientation = "right";
                break;
        }
        ship.dataset.orientation = newOrientation;
        return newOrientation
    }

    return undefined
}

function overlap(ship1, ship2) {
    const getOccupiedCells = (s) => {
        const cells = [];
        const x = Number(s.dataset.x);
        const y = Number(s.dataset.y);
        const length = Number(s.dataset.length);
        const orientation = s.dataset.orientation;
        for (let i = 0; i < length; i++) {
            if (orientation === 'right') cells.push(`${x + i},${y}`);
            if (orientation === 'down')  cells.push(`${x},${y + i}`);
            if (orientation === 'left')  cells.push(`${x - i},${y}`);
            if (orientation === 'up')    cells.push(`${x},${y - i}`);
        }
        return cells;
    };

    const cells1 = getOccupiedCells(ship1);
    const cells2 = getOccupiedCells(ship2);

    return cells1.some(cell => cells2.includes(cell));
}

function marker(shot, color) {
    const div = document.createElement("div");
    div.classList.add("shot");
    div.style.backgroundColor = color;

    div.style.gridRow = shot[1] + 1;
    div.style.gridColumn = shot[0] + 1;
    return div
}