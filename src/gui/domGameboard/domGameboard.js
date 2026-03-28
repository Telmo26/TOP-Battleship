import { Player } from "../../domain/player.js"
import { Ship } from "../../domain/ship.js";
import "./style.css"

export class DOMGameboard {
    #pendingBoats = [];
    #player;

    constructor(player) {
        if (! (player instanceof Player) ) throw new TypeError("A player is needed to build the gameboard")

        this.#player = player;
    }

    startGame() {
        for (let boat of this.#pendingBoats) {
            if (boat) {
                const x = Number(boat.getAttribute("x"));
                const y = Number(boat.getAttribute("y"));
                const orientation = boat.getAttribute("orientation");
                const length = boat.length;
                this.#player.addShip(x, y, orientation, length);
            }
        }
    }

    render() {
        const gameboard = document.createElement("div");
        gameboard.classList.add("gameboard");

        for (let ship of this.#player.ships) {
            const shipDiv = document.createElement("div");
            shipDiv.classList.add("ship");
            shipDiv.length = ship.length;
            
            computePosition(shipDiv, ship);

            if (ship.isSunk()) {
                shipDiv.classList.add("sunk");
            }

            gameboard.appendChild(shipDiv);
        }

        for (let shot of this.#player.missedShots) {
            gameboard.appendChild(marker(shot, "grey"));
        }

        for (let shot of this.#player.successfulShots) {
            gameboard.appendChild(marker(shot, "orange"));
        }

        gameboard.addEventListener("drop", (e) => {
            e.preventDefault();
            const data = JSON.parse(e.dataTransfer.getData("text/plain"));
            const el = document.getElementById(data.id);

            const size = gameboard.offsetWidth;

            let x = Math.round((e.offsetX - data.startX) / size * 10);
            let y = Math.round((e.offsetY - data.startY) / size * 10);

            const orientation = el.getAttribute("orientation");

            if (orientation === "left") {
                x += el.length - 1;
            } else if (orientation === "up") {
                y += el.length - 1;
            }

            el.setAttribute("x", x.toString());
            el.setAttribute("y", y.toString());

            const newShip = new Ship(x, y, orientation, el.length);
            const valid = computePosition(el, newShip);

            if (valid && !this.#pendingBoats.some((ship) => overlap(ship, el))) {
                this.#pendingBoats[x + 10 * y] = el;
                gameboard.appendChild(el);
            }
        })

        document.addEventListener("keydown", (e) => {
            if (e.key.toLowerCase() !== "r") return;
            const selectedShip = document.querySelector(".selected");
            if (!selectedShip) return;

            const x = Number(selectedShip.getAttribute("x"));
            const y = Number(selectedShip.getAttribute("y"));
            const oldOrientation = selectedShip.getAttribute("orientation");
            const length = selectedShip.length;

            const newOrientation = rotate(selectedShip);

            const oldShip = new Ship(x, y, oldOrientation, length);
            const ship = new Ship(x, y, newOrientation, length);

            const shipOverlap = this.#pendingBoats.some((ship) => {
                if (ship.id !== selectedShip.id) {
                    return overlap(ship, selectedShip);
                }
                return false;
            }); 

            if (shipOverlap || !computePosition(selectedShip, ship)) {
                selectedShip.setAttribute("orientation", oldOrientation);
                computePosition(selectedShip, oldShip);
            };
        });

        gameboard.addEventListener("dragover", (e) => e.preventDefault());

        return gameboard;
    }
}

function computePosition(shipDiv, ship) {
    const endCoordinates = ship.endCoordinates();

    const startX = Math.min(ship.x, endCoordinates[0])+1;
    const endX = Math.max(ship.x, endCoordinates[0])+2;

    const startY = Math.min(ship.y, endCoordinates[1])+1;
    const endY = Math.max(ship.y, endCoordinates[1])+2;

    if (startX < 1 || startY < 1 || startX > 11 || startY > 11 ||
        endX < 1 || endY < 1 || endX > 11 || endY > 11) 
    {   
        return false;
    }

    shipDiv.style.gridArea = `${startY} / ${startX} / ${endY} / ${endX}`;
    return true;
}

function rotate(ship) {
    const orientation = ship.getAttribute("orientation");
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
        ship.setAttribute("orientation", newOrientation);
        return newOrientation
    }

    return undefined
}

function overlap(ship1, ship2) {
    const r1 = ship1.getBoundingClientRect();
    const r2 = ship2.getBoundingClientRect();

    return !(
        r1.right  <= r2.left  ||
        r1.left   >= r2.right ||
        r1.bottom <= r2.top   ||
        r1.top    >= r2.bottom
    );
}

export function hiddenGameboard(defender, clickCallback) {
    const gameboard = document.createElement("div");
    gameboard.classList.add("gameboard");

    gameboard.addEventListener("click", (e) => {
        const tileSize = gameboard.clientHeight / 10;

        const x = Math.floor(e.offsetX / tileSize);
        const y = Math.floor(e.offsetY / tileSize);

        clickCallback(x, y);
    })

    for (let ship of defender.ships) {
        if (ship.isSunk()) {
            const shipDiv = document.createElement("div");
            shipDiv.classList.add("ship");
            shipDiv.length = ship.length;
            
            computePosition(shipDiv, ship);

            if (ship.isSunk()) {
                shipDiv.classList.add("sunk");
            }

            gameboard.appendChild(shipDiv);
        }
    }
    
    for (let shot of defender.missedShots) {
        gameboard.appendChild(marker(shot, "grey"));
    }

    for (let shot of defender.successfulShots) {
        gameboard.appendChild(marker(shot, "red"));
    }

    return gameboard;
}

function marker(shot, color) {
    const div = document.createElement("div");
    div.classList.add("shot");
    div.style.backgroundColor = color;

    div.style.gridRow = shot[1] + 1;
    div.style.gridColumn = shot[0] + 1;
    return div
}