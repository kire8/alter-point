const { app, BrowserWindow, ipcMain, Menu } = require("electron");
const fs = require("fs").promises;
const path = require("path");

let win = null;
const isDev = process.argv.includes("--dev");

function createWindow() {
    Menu.setApplicationMenu(null);
    win = new BrowserWindow({
        width: 1200,
        height: 800,
        fullscreen: true,
        icon: path.join(__dirname, "dist/assets/favicon/icon.png"),
        webPreferences: {
            preload: path.join(__dirname, "preload.js"),
            nodeIntegration: false,
            contextIsolation: true,
            devTools: false,
        },
    });

    if (isDev) {
        win.loadFile(path.join(__dirname, "src/index.html"));
    } else {
        win.loadFile(path.join(__dirname, "dist/index.html"));
    }

    win.on("close", (event) => {
        event.preventDefault();

        try {
            win.webContents.send("request-save");
        } catch {
            win.destroy();
        }
    });
}

app.whenReady().then(createWindow);

function getSavePaths() {
    const saveDir = app.getPath("userData");

    return {
        saveFile: path.join(saveDir, "save_demo.json"),
        tempFile: path.join(saveDir, "save_demo.tmp"),
    };
}

ipcMain.handle("close-game", async (event) => {
    win.destroy();
});

ipcMain.handle("save-game", async (event, { data, isClosing }) => {
    try {
        const { saveFile, tempFile } = getSavePaths();

        const stringData = JSON.stringify(data);
        await fs.writeFile(tempFile, stringData, "utf8");
        await fs.rename(tempFile, saveFile);
        if (isClosing) win.destroy();
        return true;
    } catch {
        return false;
    }
});

ipcMain.handle("load-game", async (event) => {
    const { saveFile } = getSavePaths();
    try {
        const data = await fs.readFile(saveFile, "utf8");
        return JSON.parse(data);
    } catch {
        return null;
    }
});

ipcMain.handle("check-path", async (event, _path) => {
    try {
        await fs.access(path.join(__dirname, isDev ? "src" : "dist", _path));
        return true;
    } catch {
        return false;
    }
});
