import Game from "./Game.js";

let game = null;
let loadedData = null;
const startScreen = document.getElementById("startScreen");
const noticeScreen = document.getElementById("noticeScreen");
const mainMenu = document.getElementById("mainMenu");

const newGameBtn = document.getElementById("newGameBtn");
const continueBtn = document.getElementById("continueBtn");
const showcaseBtn = document.getElementById("showcaseBtn");
const quitBtn = document.getElementById("quitBtn");

const creditsBtn = document.getElementById("creditsBtn");
const startCreditsModal = document.getElementById("startCreditsModal");
const closeStartCreditsBtn = document.getElementById("closeStartCreditsBtn");

const endCredits = document.getElementById("cinematicCreditsOverlay");

async function loadGame() {
    loadedData = await window.gameStorage.load();
    startScreen.style.display = "flex";
    continueBtn.disabled = loadedData === null;
}
await loadGame();
const viewport = document.querySelector(".game-viewport");

function broadcastScale() {
    const viewportWidth = viewport.offsetWidth;

    const scaleFactor = viewportWidth / 1920;

    const iframes = document.querySelectorAll("iframe");

    iframes.forEach((iframe) => {
        if (iframe.contentWindow) {
            iframe.contentWindow.postMessage({ type: "update-scale", scale: scaleFactor }, "*");
        }
    });
}

const observer = new ResizeObserver(broadcastScale);
observer.observe(viewport);

window.addEventListener("message", (event) => {
    if (event.data === "request-initial-scale") {
        broadcastScale();
    }
});

function continueToMenu() {
    noticeScreen.style.opacity = 0;

    setTimeout(() => {
        noticeScreen.style.display = "none";
        mainMenu.style.display = "flex";
    }, 600);
}

noticeScreen.addEventListener("keydown", continueToMenu, { once: true });

noticeScreen.addEventListener("click", continueToMenu, { once: true });

if (creditsBtn && startCreditsModal && closeStartCreditsBtn) {
    creditsBtn.addEventListener("click", () => {
        startCreditsModal.style.display = "flex";
    });

    closeStartCreditsBtn.addEventListener("click", () => {
        startCreditsModal.style.display = "none";
    });
}

const removeEndCreditsScreen = () => (endCredits.style.display = "none");

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") removeEndCreditsScreen();
});

document.querySelector(".cinematic-content").addEventListener("animationend", () => {
    mainMenu.style.display = "flex";
    removeEndCreditsScreen();
});
window.gameStorage.onRequestSave(() => gameManager.closeGame());
let defaultGameHTML = document.getElementById("gameScreen").outerHTML;

const startGame = (data, showcase) => {
    startScreen.style.display = "none";
    game = new Game(data, async (isEndScreen) => {
        game = null;
        await loadGame();
        document.getElementById("gameScreen").outerHTML = defaultGameHTML;
        if (isEndScreen) mainMenu.style.display = "none";
        startScreen.style.display = "flex";
    });
    game.start(showcase);
    window.gameStorage.onRequestSave(() => game.saveGame(1));
};
newGameBtn.addEventListener("click", () => {
    startGame();
    game.saveGame();
});

continueBtn.addEventListener("click", () => {
    if (!loadedData) return;
    startGame(loadedData);
});

showcaseBtn.addEventListener("click", () => {
    startGame(null, true);
});

quitBtn.addEventListener("click", () => {
    gameManager.closeGame();
});
