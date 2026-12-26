const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("gameStorage", {
    save: (data, isClosing) => ipcRenderer.invoke("save-game", { data, isClosing }),
    load: () => ipcRenderer.invoke("load-game"),

    onRequestSave: (callback) => {
        ipcRenderer.removeAllListeners("request-save");
        ipcRenderer.on("request-save", callback);
    },
});

contextBridge.exposeInMainWorld("gameBrowser", {
    checkPath: (path) => ipcRenderer.invoke("check-path", path),
});

contextBridge.exposeInMainWorld("gameManager", {
    closeGame: () => ipcRenderer.invoke("close-game"),
});
