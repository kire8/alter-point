window.addEventListener("message", (event) => {
    if (event.data && event.data.type === "update-scale") {
        document.documentElement.style.setProperty("--scale", event.data.scale);
    }
});
window.parent.postMessage("request-initial-scale", "*");

window.addEventListener("click", browser._topThisWindow, { capture: true });

window.addEventListener("keydown", browser._handleControlsSound);

window.addEventListener("mousedown", browser._handleControlsSound);
