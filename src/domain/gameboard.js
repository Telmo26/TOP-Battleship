import { Ship } from "./ship.js";

export class Gameboard {
    ships = [];
    missedShots = [];
    successfulShots = [];

    placeShip(x, y, orientation, length) {
        const newShip = new Ship(x, y, orientation, length);
        const endCoordinates = newShip.endCoordinates();

        if (x < 0 || x > 9 || endCoordinates[0] < 0 ||endCoordinates[0] > 9 || 
            y < 0 || y > 9 || endCoordinates[1] < 0 ||endCoordinates[1] > 9) {
            throw new RangeError("The coordinates of the ships must be between 0 and 9")
        }

        if (this.ships.some((ship) => shipsOverlap(ship, newShip))) {
            throw new Error(`Ship collision when attempting to add Ship(${x}, ${y}, ${orientation}, ${length})`)
        }

        this.ships.push(newShip);
    }

    receiveAttack(x, y) {
        if (this.missedShots.some((shot) => shot[0] === x && shot[1] === y) ||
            this.successfulShots.some((shot) => shot[0] === x && shot[1] === y)) 
        {
            return false;
        }

        const ship = this.ships.find((ship) => {
            let endCoordinates = ship.endCoordinates();
            let minX = Math.min(ship.x, endCoordinates[0]);
            let maxX = Math.max(ship.x, endCoordinates[0]);

            let minY = Math.min(ship.y, endCoordinates[1]);
            let maxY = Math.max(ship.y, endCoordinates[1]);

            return x >= minX && x <= maxX && 
                   y >= minY && y <= maxY;
        })

        if (ship) {
            this.successfulShots.push([x, y]);
            ship.hit();
        }
        else {
          this.missedShots.push([x, y]);
        }

        return true;
    }

    allShipsSunk() {
        return this.ships.every((ship) => ship.isSunk());
    }
}

function shipsOverlap(ship1, ship2) {
  const s1 = normalize(ship1);
  const s2 = normalize(ship2);

  const s1Horizontal = s1.y1 === s1.y2;
  const s2Horizontal = s2.y1 === s2.y2;

  // Both horizontal
  if (s1Horizontal && s2Horizontal) {
    if (s1.y1 !== s2.y1) return false;
    return rangesOverlap(s1.minX, s1.maxX, s2.minX, s2.maxX);
  }

  // Both vertical
  if (!s1Horizontal && !s2Horizontal) {
    if (s1.x1 !== s2.x1) return false;
    return rangesOverlap(s1.minY, s1.maxY, s2.minY, s2.maxY);
  }

  // One horizontal, one vertical
  const horizontal = s1Horizontal ? s1 : s2;
  const vertical = s1Horizontal ? s2 : s1;

  return (
    vertical.x1 >= horizontal.minX &&
    vertical.x1 <= horizontal.maxX &&
    horizontal.y1 >= vertical.minY &&
    horizontal.y1 <= vertical.maxY
  );
}

function normalize(ship) {
  const [x1, y1] = [ship.x, ship.y];
  const [x2, y2] = ship.endCoordinates();

  return {
    x1,
    y1,
    x2,
    y2,
    minX: Math.min(x1, x2),
    maxX: Math.max(x1, x2),
    minY: Math.min(y1, y2),
    maxY: Math.max(y1, y2),
  };
}

function rangesOverlap(aMin, aMax, bMin, bMax) {
  return aMax >= bMin && bMax >= aMin;
}
