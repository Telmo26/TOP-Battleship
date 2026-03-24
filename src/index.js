import { Player } from "./domain/player.js";
import { createGameboard } from "./gui/gameboard/gameboard.js";
import "./style.css";

const player1 = new Player();
player1.addShip(0, 0, "right", 3);
player1.addShip(3, 2, "up", 3);

const player2 = new Player();
player2.addShip(8, 6, "left", 4)

document.getElementById("left").appendChild(createGameboard(player1));
document.getElementById("right").appendChild(createGameboard(player2));