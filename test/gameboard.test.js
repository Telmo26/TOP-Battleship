import { Ship } from "../src/domain/ship";
import { Gameboard } from "../src/domain/gameboard";

test("gameboards must be able to place ships", () => {
    const gameboard = new Gameboard();
    gameboard.placeShip(0, 0, "right", 4);

    expect(gameboard.ships).toEqual([{}])
})

test("gameboard can receive successful attack", () => {
    const gameboard = new Gameboard();
    gameboard.placeShip(0, 0, "right", 4);

    gameboard.receiveAttack(0, 0);
    const ship = gameboard.ships[0];
    expect(ship.hits).toBe(1);
})

test("gameboard logs unsuccessful attack", () => {
    const gameboard = new Gameboard();
    gameboard.placeShip(0, 0, "right", 4);

    gameboard.receiveAttack(0, 4);
    expect(gameboard.missedShots).toContainEqual([0, 4])
})

test("gamebord reports all ships sunk correctly", () => {
    const gameboard = new Gameboard();
    gameboard.placeShip(0, 0, "right", 4);

    for (let i = 0 ; i < 3 ; i++) {
        gameboard.receiveAttack(i, 0);
        expect(gameboard.allShipsSunk()).toBe(false);
    }
    gameboard.receiveAttack(3, 0);
    expect(gameboard.allShipsSunk()).toBe(true);
})