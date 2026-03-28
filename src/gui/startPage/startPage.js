import "./style.css"

export function startPage(startCallback) {
    const selector = document.createElement("div");
    selector.classList.add("selector");

    const form = document.createElement("form");
    form.innerHTML = `
    <h2>Player 1</h2>
    <h2>Player 2</h2>
    <div>
        <label for="player1-human">Human</label>
        <input type="radio" id="player1-human" name="player1-type" value="human" checked="checked">

        <label for="player1-computer">Computer</label>
        <input type="radio" id="player1-computer" name="player1-type" value="computer">
    </div>

    <div>
        <label for="player2-human">Human</label>
        <input type="radio" id="player2-human" name="player2-type" value="human" checked="checked">

        <label for="player2-computer">Computer</label>
        <input type="radio" id="player2-computer" name="player2-type" value="computer">
    </div>

    <button type="submit">Start the game!</button>
    `

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const formData = new FormData(form);
        const player1 = formData.get("player1-type");
        const player2 = formData.get("player2-type");

        startCallback(player1, player2);
    })

    selector.append(form);

    return selector
}