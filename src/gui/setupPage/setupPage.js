import { createGameboard } from "../gameboard/gameboard.js";
import "./style.css"

export function setupPage(player) {
    const gameboard = createGameboard(player);

    const ships = document.createElement("div");
    ships.classList.add("ships");
    
    const carriers = document.createElement("div");

    const carrier = document.createElement("div");
    carrier.classList.add("ship", "carrier");
    carrier.draggable = true;

    carriers.appendChild(carrier);

    const battleships = document.createElement("div");
    for (let i = 0 ; i < 2 ; i++) {
        const battleship = document.createElement("div");
        battleship.classList.add("ship", "battleship");
        battleship.draggable = true;
        battleships.appendChild(battleship);
    }

    const destroyers = document.createElement("div");
    for (let i = 0 ; i < 3 ; i++) {
        const destroyer = document.createElement("div");
        destroyer.classList.add("ship", "destroyer");
        destroyer.draggable = true;
        destroyers.appendChild(destroyer);
    }

    const submarines = document.createElement("div");
    for (let i = 0 ; i < 4 ; i++) {
        const submarine = document.createElement("div");
        submarine.classList.add("ship", "submarine");
        submarine.draggable = true;
        submarines.appendChild(submarine);
    }

    const patrolBoats = document.createElement("div");
    for (let i = 0 ; i < 5 ; i++) {
        const patrolBoat = document.createElement("div");
        patrolBoat.classList.add("ship", "patrol-boat");
        patrolBoat.draggable = true;
        patrolBoats.appendChild(patrolBoat);
    }

    ships.append(carriers, battleships, destroyers, submarines, patrolBoats);
    return [gameboard, ships]
}