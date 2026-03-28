import "./style.css"

let selectedShip = null;

export function setupPage() {
    const ships = document.createElement("div");
    ships.id = "ships";

    const carrier = document.createElement("div");
    carrier.id = "carrier";
    carrier.classList.add("ship", "carrier");
    carrier.dataset.length = 5;

    const battleship = document.createElement("div");
    battleship.id = "battleship";
    battleship.classList.add("ship", "battleship")
    battleship.dataset.length = 4;

    const destroyer = document.createElement("div");
    destroyer.id = "destroyer";
    destroyer.classList.add("ship", "destroyer");
    destroyer.dataset.length = 3;

    const submarine = document.createElement("div");
    submarine.id = "submarine";
    submarine.classList.add("ship", "submarine");
    submarine.dataset.length = 3;

    const patrolBoat = document.createElement("div");
    patrolBoat.id = "patrol-boat";
    patrolBoat.classList.add("ship", "patrol-boat");
    patrolBoat.dataset.length = 2

    const shipList = [carrier, battleship, destroyer, submarine, patrolBoat]

    for (let ship of shipList) {
        ship.draggable = true;
        ship.addEventListener("dragstart", function(e) {
            const startX = e.offsetX;
            const startY = e.offsetY;

            e.dataTransfer.setData("text/plain", JSON.stringify({
                id: this.id,
                startX,
                startY
            }));
        })

        ship.addEventListener("click", (e) => {
            e.stopPropagation();

            selectedShip?.classList.remove("selected");

            selectedShip = ship;
            ship.classList.add("selected");
        })

        ship.addEventListener("drop", (e) => e.stopPropagation())

        ship.dataset.orientation = "right";
    }

    ships.append(...shipList);
    return ships
}