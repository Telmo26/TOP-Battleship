import { Player } from "../../domain/player.js"
import "./style.css"

export function createGameboard(player) {
    if (! (player instanceof Player) ) throw new TypeError("A player is needed to build the gameboard")

    const gameboard = document.createElement("div");
    gameboard.classList.add("gameboard");

    for (let ship of player.ships) {
        const shipDiv = document.createElement("div");
        shipDiv.classList.add("ship");
        shipDiv.length = ship.length;
        
        computePosition(shipDiv, ship);

        gameboard.appendChild(shipDiv);
    }

    return gameboard;
}

function computePosition(shipDiv, ship) {
    const endCoordinates = ship.endCoordinates();

    const startX = Math.min(ship.x, endCoordinates[0])+1;
    const endX = Math.max(ship.x, endCoordinates[0])+2;

    const startY = Math.min(ship.y, endCoordinates[1])+1;
    const endY = Math.max(ship.y, endCoordinates[1])+2;

    shipDiv.style.gridArea = `${startY} / ${startX} / ${endY} / ${endX}`;
}