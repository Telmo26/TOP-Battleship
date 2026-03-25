import { Game } from "../src/domain/game";
import { Player } from "../src/domain/player";
import { Ship } from "../src/domain/ship";

test("Game must have two players", () => {
    const game = new Game("human", "human");
    expect(game.players).toEqual([new Player(), new Player()])
})

test("Game must allow either player to be a computer", () => {
    let game = new Game("computer", "human");
    expect(game.players).toEqual([new Player(), new Player()])

    game = new Game("human", "computer");
    expect(game.players).toEqual([new Player(), new Player()])
})

test("Game must allow a player to add ships", () => {
    const game = new Game("human", "human");
    game.placeShip(0, 0, "right", 3);

    expect(game.players[0].ships).toEqual([new Ship()])
})

test("Game must allow the other player to hit the ships", () => {
    const game = new Game("human", "human");
    game.placeShip(0, 0, "right", 3);

    game.switchTurn();

    game.attack(0, 0);

    expect(game.players[0].ships[0].hits).toBe(1)
})