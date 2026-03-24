import { Ship } from "../src/domain/ship";

test("ship gets created", () => {
    const ship = new Ship(0, 0, "right", 3);
    expect(ship).not.toBe(undefined);
})

test("ships gets destroyed when hit enough times", () => {
    const ship = new Ship(0, 0, "right", 3);
    for (let i = 0 ; i < 3 ; i++) ship.hit();
    expect(ship.isSunk()).toBe(true);

    const ship2 = new Ship(0, 0, "right", 5);
    for (let i = 0 ; i < 5 ; i++) ship2.hit();
    expect(ship2.isSunk()).toBe(true);
})

test("hitting a destroyed ship doesn't change its state", () => {
    const ship = new Ship(0, 0, "right", 3);
    for (let i = 0 ; i < 3 ; i++) ship.hit();
    expect(ship.isSunk()).toBe(true);

    ship.hit();
    expect(ship.isSunk()).toBe(true);
})