import DB from "./DB.js";
import {
    create,
    createSVG,
    createAppInWindow,
    findPath,
    topThisWindow,
    createAnalytics,
    sleep,
} from "./Utils.js";

const viewport = document.querySelector(".game-viewport");

export const createBrowserWindow = (appState, windowId, _game) => {
    const { state, dynamicDB, browserHistory } = _game;

    const closePath =
        "m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z";

    const DOMAINS = {
        "browser://home": { basePath: "pages/home", hideAddress: true },
        "browser://history": { basePath: "pages/history", hideAddress: false },
        "kithchat.com": { basePath: "pages/kithChat", hideAddress: false },
        "wikix.org": { basePath: "pages/wikiX", hideAddress: false },
        "frmi.gov": { basePath: "pages/frmi", hideAddress: false },
    };

    const ALLOWED_SCHEMES = ["browser", "http", "https"];

    const NOT_FOUND_REF = "pages/notfound/index.html";
    const NO_NET_REF = "pages/nonet/index.html";
    const DEFAULT_URL = "browser://home";

    const resolveRoute = async (inputUrl) => {
        let cleanedInput = inputUrl.trim().toLowerCase();

        const hashSplit = cleanedInput.split("#");
        const [urlWithoutHash, hash] = hashSplit;

        const querySplit = urlWithoutHash.split("?");
        const coreUrl = querySplit[0];
        const queryString = querySplit[1];

        let scheme = coreUrl.match(/^([^\/?#]+):\/\//)?.[1] ?? "https";
        const urlWithoutScheme = coreUrl.replace(/^([^\/?#]+):\/\//, "");
        if (scheme !== "browser") cleanedInput = cleanedInput.replace(`${scheme}://`, "");

        let [, domainName = null, path = ""] = urlWithoutScheme.match(/^([^\/?#]+)(.*)$/);

        const domainConfig =
            scheme === "browser" ? DOMAINS["browser://" + domainName] : DOMAINS[domainName];

        if (!state.internet) {
            return {
                url: cleanedInput,
                ref: NO_NET_REF,
                domainConfig: { hideAddress: domainConfig?.hideAddress ?? false },
                extra: { domainName },
            };
        } else if (!domainConfig || !ALLOWED_SCHEMES.includes(scheme)) {
            return {
                url: cleanedInput,
                ref: NOT_FOUND_REF,
                domainConfig: { hideAddress: false },
                extra: { domainName },
            };
        }

        let fileRef = domainConfig.basePath;

        if (path && path.length > 0) {
            fileRef += path;

            const lastPart = path.split("/").pop();
            const hasExtension = lastPart.includes(".");

            if (!hasExtension) {
                fileRef += "/index.html";
            }
        } else {
            fileRef += "/index.html";
        }

        const fileExist = await window.gameBrowser.checkPath(fileRef);
        if (!fileExist) {
            fileRef = domainConfig.basePath + "/index.html";
        }

        return {
            url: cleanedInput,
            ref: fileRef,
            domainConfig,
            extra: { scheme, domainName, path, queryString, hash },
        };
    };

    const createSuggestionItem = (obj) => {
        const node = create("div", { className: "suggestion" }, [
            createSVG(navSvgOpts, historySVGPath),
            create("span", { textContent: obj.title }),
        ]);
        node.dataset.url = obj.url;
        return node;
    };

    const updateSuggestionItem = () => {
        const text = addressInput.value;
        const _suggestions = browserHistory
            .filter(
                (e) =>
                    e.title.toLowerCase().includes(text.toLowerCase()) ||
                    e.url.toLowerCase().includes(text.toLowerCase()),
            )
            .slice(0, 10)
            .map((e) => createSuggestionItem(e));
        suggestions.replaceChildren(..._suggestions);
    };

    const addTabBtnContainer = create("div", { className: "add-tab-btn-container" }, [
        create("button", { className: "add-tab-btn" }, [
            createSVG(
                { viewBox: "0 -960 960 960" },
                "M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z",
            ),
        ]),
    ]);
    const tabsContainer = create("div", { className: "tabs" }, [addTabBtnContainer]);

    const controls = create("div", { className: "controls" }, [
        create("button", { className: "control-btn minimize" }, [
            createSVG({ viewBox: "0 -960 960 960" }, "M240-120v-80h480v80H240Z"),
        ]),
        create("button", { className: "control-btn fullscreen" }, [
            createSVG(
                { viewBox: "0 -960 960 960" },
                "M120-120v-200h80v120h120v80H120Zm520 0v-80h120v-120h80v200H640ZM120-640v-200h200v80H200v120h-80Zm640 0v-120H640v-80h200v200h-80Z",
            ),
        ]),
        create("button", { className: "control-btn close red" }, [
            createSVG({ viewBox: "0 -960 960 960" }, closePath),
        ]),
    ]);

    const topContainer = create("div", { className: "top-container" }, [tabsContainer, controls]);

    const navSvgOpts = { height: "24px", viewBox: "0 -960 960 960", width: "24px" };
    const historySVGPath =
        "M480-120q-138 0-240.5-91.5T122-440h82q14 104 92.5 172T480-200q117 0 198.5-81.5T760-480q0-117-81.5-198.5T480-760q-69 0-129 32t-101 88h110v80H120v-240h80v94q51-64 124.5-99T480-840q75 0 140.5 28.5t114 77q48.5 48.5 77 114T840-480q0 75-28.5 140.5t-77 114q-48.5 48.5-114 77T480-120Zm112-192L440-464v-216h80v184l128 128-56 56Z";

    const backBtn = create("button", { className: "toolbar-nav-btn", disabled: true }, [
        createSVG(navSvgOpts, "m313-440 224 224-57 56-320-320 320-320 57 56-224 224h487v80H313Z"),
    ]);
    const forwardBtn = create("button", { className: "toolbar-nav-btn", disabled: true }, [
        createSVG(navSvgOpts, "M647-440H160v-80h487L423-744l57-56 320 320-320 320-57-56 224-224Z"),
    ]);
    const refreshBtn = create("button", { className: "toolbar-nav-btn" }, [
        createSVG(
            navSvgOpts,
            "M480-160q-134 0-227-93t-93-227q0-134 93-227t227-93q69 0 132 28.5T720-690v-110h80v280H520v-80h168q-32-56-87.5-88T480-720q-100 0-170 70t-70 170q0 100 70 170t170 70q77 0 139-44t87-116h84q-28 106-114 173t-196 67Z",
        ),
    ]);

    const toolbarNav = create("div", { className: "toolbar-nav" }, [
        backBtn,
        forwardBtn,
        refreshBtn,
    ]);

    const addressInput = create("input", { className: "address", placeholder: "Type a URL" });
    const suggestions = create("div", { className: "suggestions" }, [
        ...browserHistory.map((e) => createSuggestionItem(e)).slice(0, 10),
    ]);
    const addressBar = create("div", { className: "address-bar" }, [addressInput, suggestions]);

    const historyBtn = create("button", { className: "toolbar-nav-btn" }, [
        createSVG(navSvgOpts, historySVGPath),
    ]);
    const toolbarPagesNav = create("div", { className: "toolbar-nav" }, [historyBtn]);

    const progressBar = create("div", {
        className: "loading-progress",
        style: "position: absolute; bottom: -0.3cqw; left: 0; height: 0.3cqw; z-index: 5; background: #0b57d0; width: 0%; opacity: 0; transition: width 0.4s ease, opacity 0.3s ease;",
    });

    const toolbar = create("div", { className: "toolbar", style: "position: relative;" }, [
        toolbarNav,
        addressBar,
        toolbarPagesNav,
        progressBar,
    ]);

    const contentContainer = create("div", { className: "browser-content-wrapper" });

    let currentActiveTab = null;

    const updateUI = () => {
        if (!currentActiveTab) return;
        const state = currentActiveTab._state;

        backBtn.disabled = state.back.length === 0;
        forwardBtn.disabled = state.forward.length === 0;

        if (state.activeRoute) {
            if (state.addressDraft.toLowerCase() !== state.activeRoute.url.toLowerCase()) {
                addressInput.value = state.addressDraft;
            } else if (state.activeRoute.domainConfig.hideAddress) {
                addressInput.value = "";
            } else {
                addressInput.value = encodeURI(state.currentURL);
            }
        } else {
            addressInput.value = "";
        }
        updateSuggestionItem();

        tabsContainer.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
        currentActiveTab.classList.add("active");

        if (state.isLoading) {
            progressBar.style.opacity = "1";
            progressBar.style.width = "70%";
        } else {
            progressBar.style.width = "100%";
            setTimeout(() => {
                if (!currentActiveTab._state.isLoading) {
                    progressBar.style.opacity = "0";
                    setTimeout(() => {
                        progressBar.style.width = "0%";
                    }, 300);
                }
            }, 300);
        }
    };

    const goTo = async (url, isNavigatingHistory = false) => {
        if (!currentActiveTab) return;
        url = decodeURI(url);
        const state = currentActiveTab._state;

        if (!isNavigatingHistory && state.currentURL) {
            state.back.push(state.currentURL);
            state.forward = [];
        }

        const targetRoute = await resolveRoute(url);

        state.activeRoute = targetRoute;
        state.currentURL = targetRoute.url;
        state.addressDraft = targetRoute.url;

        state.isLoading = true;
        updateUI();

        setTimeout(() => {
            state._iframe.src = targetRoute.ref;
        }, 400);
    };

    const swapTab = (tabNode) => {
        currentActiveTab = tabNode;

        Array.from(contentContainer.children).forEach((iframe) => {
            iframe.style.display = "none";
        });

        tabNode._state._iframe.style.display = "block";

        updateUI();
    };

    const addTab = () => {
        const closeBtn = create("button", { className: "tab-close" }, [
            createSVG({ viewBox: "0 -960 960 960" }, closePath),
        ]);

        const node = create("div", { className: "tab" }, [
            create("span", { textContent: "New Tab" }),
            closeBtn,
        ]);

        const _iframe = create("iframe", { className: "browser-content" });
        _iframe.setAttribute("sandbox", "allow-scripts allow-same-origin");

        _iframe.style.display = "none";
        contentContainer.appendChild(_iframe);

        Object.defineProperty(_iframe, "src", {
            set: async function (targetUrl) {
                if (!targetUrl || targetUrl === "about:blank") {
                    _iframe.setAttribute("src", targetUrl);
                    return;
                }

                try {
                    const response = await fetch(targetUrl);
                    const htmlContent = await response.text();

                    _iframe.setAttribute("src", "about:blank");

                    const win = _iframe.contentWindow;
                    const doc = _iframe.contentDocument;

                    if (win && doc) {
                        const desktopDoc = document.getElementById("desktop");
                        win.browser = {
                            goTo,
                            _fetch(method, key, value) {
                                if (method === "POST") {
                                    const changeableKeys = ["kithChatAccount"];
                                    if (!changeableKeys.includes(key)) return;
                                    _game[key] = value;
                                } else {
                                    return _game[key];
                                }
                            },
                            getTime() {
                                return _game.gameTime.getTime();
                            },
                            getBrowserHistory() {
                                return browserHistory;
                            },
                            updateRoute(url) {
                                const state = node._state;
                                state.currentURL = url;
                                state.addressDraft = url;
                                state.activeRoute.url = url;
                                addressInput.value = encodeURI(url);
                            },
                            getRoute() {
                                return node._state.activeRoute;
                            },
                            removeHistoryItem(id) {
                                const index = browserHistory.findIndex((e) => e.id === +id);
                                browserHistory.splice(index, 1);
                            },
                            updateTitle(title, onlyTitle) {
                                node.querySelector("span").textContent = title;
                                if (onlyTitle || browserHistory[0]?.title === title) return;
                                browserHistory.unshift({
                                    id: _game.uniqueUpdate(),
                                    title,
                                    url: node._state.currentURL,
                                    created: _game.gameTime.getTime(),
                                });
                            },
                            _topThisWindow() {
                                const _window = desktopDoc.querySelector(
                                    `[data-window-id="${windowId}"]`,
                                );
                                topThisWindow(_window);
                            },
                            _handleControlsSound(e) {
                                _game.handleControlsSound(e);
                            },
                            DB: DB[node._state.activeRoute.extra.domainName],
                            dynamicDB: dynamicDB[node._state.activeRoute.extra.domainName],
                        };

                        const viewportWidth = viewport.offsetWidth;
                        const scaleFactor = viewportWidth / 1920;
                        doc.open();
                        doc.write(htmlContent.replace(/--scale:\s*1/g, `--scale: ${scaleFactor};`));
                        doc.close();
                    }
                } catch (err) {
                    console.warn(
                        "Proxy injection failed, falling back to standard source loading",
                        err,
                    );
                    _iframe.setAttribute("src", targetUrl);
                }
            },
            get: function () {
                return _iframe.getAttribute("src");
            },
            configurable: true,
            enumerable: true,
        });

        _iframe.addEventListener("load", () => {
            node._state.isLoading = false;
            if (currentActiveTab === node) updateUI();
        });

        node._state = {
            back: [],
            forward: [],
            addressDraft: "",
            currentURL: "",
            activeRoute: null,
            isLoading: false,
            _iframe,
        };

        node.addEventListener("click", () => swapTab(node));

        closeBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const tabs = Array.from(tabsContainer.querySelectorAll(".tab"));
            if (tabs.length <= 1) return;

            const index = tabs.indexOf(node);
            node.remove();
            node._state._iframe.remove();

            if (currentActiveTab === node) {
                const nextTab = tabs[index + 1] || tabs[index - 1];
                if (nextTab) swapTab(nextTab);
            }
        });

        addTabBtnContainer.before(node);
        swapTab(node);

        goTo(DEFAULT_URL);
        return node;
    };

    addressInput.addEventListener("keyup", (e) => {
        const value = e.target.value;
        if (currentActiveTab) {
            currentActiveTab._state.addressDraft = value;
        }
        updateSuggestionItem();
        if (e.key === "Enter" || e.keyCode === 13) {
            addressInput.blur();
            goTo(value);
        }
    });

    suggestions.addEventListener("mousedown", (e) => {
        e.preventDefault();
    });

    suggestions.addEventListener("click", (e) => {
        addressInput.blur();
        const url = e.target.closest(".suggestion")?.dataset.url;
        if (url) goTo(url);
    });

    backBtn.addEventListener("click", () => {
        const state = currentActiveTab?._state;
        if (!state || !state.back.length) return;

        state.forward.push(state.currentURL);
        const previousUrl = state.back.pop();
        goTo(previousUrl, true);
    });

    forwardBtn.addEventListener("click", () => {
        const state = currentActiveTab?._state;
        if (!state || !state.forward.length) return;

        state.back.push(state.currentURL);
        const nextUrl = state.forward.pop();
        goTo(nextUrl, true);
    });

    refreshBtn.addEventListener("click", () => {
        const state = currentActiveTab?._state;
        goTo(state.currentURL, true);
    });

    addTabBtnContainer.addEventListener("click", () => addTab());

    historyBtn.addEventListener("click", () => goTo("browser://history"));

    addTab();

    const node = create("div", { className: "browser-window application-window fullscreen" }, [
        topContainer,
        toolbar,
        contentContainer,
    ]);

    node.dataset.windowId = windowId;
    node.dataset.id = appState.id;
    node.dataset.title = appState.name;
    node.dataset.is = appState.is;

    return node;
};

export const createPasswordPromptWindow = (appState, password, name, windowId, resolve, reject) => {
    const zIndex = 100 + document.querySelectorAll(".application-window").length + 1;

    const passwordInput = create("input", {
        type: "password",
        className: "prompt-password-input",
        placeholder: "Password",
    });

    const errorMessage = create("span", {
        className: "prompt-error-message",
        textContent: "",
    });

    const okButton = create("button", { className: "prompt-btn ok", textContent: "OK" });
    const cancelButton = create("button", {
        className: "prompt-btn cancel",
        textContent: "Cancel",
    });
    const closeButton = create("button", { className: "control-btn close red" }, [
        createSVG(
            { height: "20px", viewBox: "0 -960 960 960", width: "20px" },
            "m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z",
        ),
    ]);

    const node = create(
        "div",
        {
            className: "alert-window password-prompt-window application-window",
            style: `z-index: ${zIndex}`,
        },
        [
            create("div", { className: "top-container" }, [
                create("div", { className: "viewer-title" }, [
                    create("span", { textContent: name }),
                ]),
                create("div", { className: "controls" }, [closeButton]),
            ]),

            create("div", { className: "alert-container" }, [
                create("div", { className: "alert-content-wrapper" }, [
                    create("div", { className: "alert-message-box" }, [
                        create("h4", {
                            className: "alert-status-text",
                            textContent: "Password required",
                        }),
                        create("p", {
                            className: "alert-description",
                            textContent: "Enter your password to open this file.",
                        }),
                        passwordInput,
                        errorMessage,
                        create("div", { className: "prompt-actions" }, [okButton, cancelButton]),
                    ]),
                ]),
            ]),
        ],
    );

    node.dataset.windowId = windowId;
    node.dataset.title = name;
    node.dataset.is = appState.is;

    const closeWindow = () => reject();

    const handleVerification = () => {
        if (passwordInput.value === password) {
            resolve();
        } else {
            errorMessage.textContent = "Incorrect password.";
            passwordInput.value = "";
            passwordInput.focus();
        }
    };

    okButton.addEventListener("click", handleVerification);
    cancelButton.addEventListener("click", closeWindow);
    closeButton.addEventListener("click", closeWindow);

    return node;
};

export const createAlertWindow = (appState, name, windowId) => {
    const zIndex = 100 + document.querySelectorAll(".application-window").length + 1;

    const alertType = appState.type || "info";

    let iconSvgPath =
        "M440-280h80v-240h-80v240Zm40-320q17 0 28.5-11.5T520-640q0-17-11.5-28.5T480-680q-17 0-28.5 11.5T440-640q0 17 11.5 28.5T480-600Zm0 520q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q167 0 283.5-116.5T800-480q0-167-116.5-283.5T480-800q-167 0-283.5 116.5T80-480q0 167 116.5 283.5T480-80Zm0-400Z";

    if (alertType === "warning" || alertType === "error") {
        iconSvgPath =
            "M480-280q17 0 28.5-11.5T520-320q0-17-11.5-28.5T480-360q-17 0-28.5 11.5T440-320q0 17 11.5 28.5T480-280Zm-40-160h80v-240h-80v240Zm40 360q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z";
    }

    const node = create(
        "div",
        {
            className: `alert-window application-window type-${alertType}`,
            style: `z-index: ${zIndex}`,
        },
        [
            create("div", { className: "top-container" }, [
                create("div", { className: "viewer-title" }, [
                    create("span", { textContent: name }),
                ]),

                create("div", { className: "controls" }, [
                    create("button", { className: "control-btn close red" }, [
                        createSVG(
                            { height: "20px", viewBox: "0 -960 960 960", width: "20px" },
                            "m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z",
                        ),
                    ]),
                ]),
            ]),

            create("div", { className: "alert-container" }, [
                create("div", { className: "alert-content-wrapper" }, [
                    create("div", { className: "alert-icon-box" }, [
                        createSVG(
                            { height: "28px", viewBox: "0 -960 960 960", width: "28px" },
                            iconSvgPath,
                        ),
                    ]),
                    create("div", { className: "alert-message-box" }, [
                        create("h4", {
                            className: "alert-status-text",
                            textContent: "File in Recycle Bin",
                        }),
                        create("p", {
                            className: "alert-description",
                            textContent:
                                "This file is in the Recycle Bin and can't be opened. To open it, drag it out of the Recycle Bin first.",
                        }),
                    ]),
                ]),
            ]),
        ],
    );

    node.dataset.windowId = windowId;
    node.dataset.title = name;
    node.dataset.is = appState.is;

    return node;
};

export const createSacredTextViewWindow = (appState, windowId, _game) => {
    const node = createTextViewerWindow(appState, windowId);

    const editor = create("div", {
        contentEditable: "true",
        className: "viewer-text",
        spellcheck: false,
    });

    editor.addEventListener("paste", (e) => {
        e.preventDefault();
        const text = (e.originalEvent || e).clipboardData.getData("text/plain");
        document.execCommand("insertText", false, text);
    });

    node.querySelector("textarea").replaceWith(editor);

    const scriptureTexts = appState.content;

    let typingTimeout = null;
    let isTyping = false;
    let animatingLines = new Set();

    const initializeEditor = () => {
        const maxLine = Math.max(...scriptureTexts.map((item) => item.line), 0);

        let htmlContent = [];

        for (let i = 0; i <= maxLine; i++) {
            const saved = scriptureTexts.find((item) => item.line === i);

            htmlContent.push(
                `<div id="line-${i}" style="transition: opacity 0.5s ease-in-out;">${saved?.text || "<br>"}</div>`,
            );
        }

        editor.innerHTML = htmlContent.join("");
    };
    initializeEditor();

    const getActiveLineIndex = () => {
        const selection = window.getSelection();
        if (!selection || !selection.rangeCount) return -1;

        let node = selection.getRangeAt(0).startContainer;
        if (node === editor) return -1;

        while (node && node.parentNode !== editor) {
            node = node.parentNode;
        }

        if (!node) return -1;
        return Array.from(editor.children).indexOf(node);
    };

    const changeLineWithAnimation = async (text, line, forceNoFadeOut = false) => {
        if (animatingLines.has(line)) return;
        animatingLines.add(line);

        while (editor.children.length <= line) {
            const newDiv = document.createElement("div");
            newDiv.id = `line-${editor.children.length}`;
            newDiv.style.transition = "opacity 0.5s ease-in-out";
            newDiv.style.opacity = "0";
            newDiv.innerHTML = "<br>";
            editor.appendChild(newDiv);
        }

        const targetDiv = editor.querySelector(`#line-${line}`);
        if (!targetDiv) {
            animatingLines.delete(line);
            return;
        }

        const currentText = targetDiv.innerText.replace(/\n/g, "");

        if (currentText === text && targetDiv.style.opacity === "1") {
            animatingLines.delete(line);
            return;
        }

        if (!forceNoFadeOut && currentText.trim().length > 0) {
            targetDiv.style.opacity = "0";
            await sleep(500);
        } else {
            targetDiv.style.opacity = "0";
        }

        if (!forceNoFadeOut && line === getActiveLineIndex() && isTyping) {
            targetDiv.style.opacity = "1";
            animatingLines.delete(line);
            return;
        }

        targetDiv.innerHTML = text || "<br>";
        targetDiv.offsetHeight;

        await sleep(30);

        targetDiv.style.opacity = "1";
        await sleep(500);

        animatingLines.delete(line);
    };

    const checkAndAnimateLines = () => {
        if (!node.isConnected) {
            clearInterval(checkLinesInterval);
            clearTimeout(typingTimeout);
            return;
        }

        const currentActiveLine = getActiveLineIndex();
        const isEditorEmpty = editor.innerText.replace(/\n/g, "").trim() === "";

        if (isEditorEmpty && isTyping) return;

        scriptureTexts.forEach((item) => {
            if (item.line === currentActiveLine && isTyping) {
                return;
            }

            if (animatingLines.has(item.line)) return;

            const targetDiv = editor.querySelector(`#line-${item.line}`);
            const currentText = targetDiv ? targetDiv.innerText.replace(/\n/g, "") : "";

            if (currentText !== item.text || (targetDiv && targetDiv.style.opacity === "0")) {
                changeLineWithAnimation(item.text, item.line);
            }
        });
    };

    const checkLinesInterval = setInterval(checkAndAnimateLines, 200);

    editor.addEventListener("input", async () => {
        const textValue = editor.innerText.replace(/\n/g, "").trim();

        if (textValue === "") {
            isTyping = false;
            clearTimeout(typingTimeout);
            animatingLines.clear();

            let maxLine = Math.max(...scriptureTexts.map((i) => i.line), 0);
            let freshHTML = [];
            for (let i = 0; i <= maxLine; i++) {
                freshHTML.push(
                    `<div id="line-${i}" style="transition: opacity 0.5s ease-in-out; opacity: 0;"><br></div>`,
                );
            }
            editor.innerHTML = freshHTML.join("");

            await sleep(20);

            for (let i = 0; i < maxLine; i++) {
                const item = scriptureTexts.find((e) => e.line === i) ?? { text: "", line: i };
                changeLineWithAnimation(item.text, item.line, true);
            }
            return;
        }

        const activeLineIndex = getActiveLineIndex();
        Array.from(editor.children).forEach((div, idx) => {
            div.id = `line-${idx}`;
            if (!div.style.transition) {
                div.style.transition = "opacity 0.5s ease-in-out";
            }

            if (idx === activeLineIndex) {
                const currentLineText = div.innerText.replace(/\n/g, "");

                const existingLine = appState.content.find((item) => item.line === idx);
                _game.decreeWrite(appState.content, currentLineText, idx);
            }
        });

        isTyping = true;
        clearTimeout(typingTimeout);

        typingTimeout = setTimeout(() => {
            isTyping = false;
            checkAndAnimateLines();
        }, 800);
    });

    return node;
};

export const createTextViewerWindow = (appState, windowId) => {
    const zIndex = 100 + document.querySelectorAll(".application-window").length + 1;
    const textContent = appState.content || "";

    const textarea = create("textarea", {
        className: "viewer-text",
        value: textContent,
        spellcheck: false,
    });

    textarea.addEventListener("input", (e) => {
        appState.content = e.target.value;
    });

    const node = create(
        "div",
        {
            className: "text-viewer-window application-window",
            style: `z-index: ${zIndex}`,
        },
        [
            create("div", { className: "top-container" }, [
                create("div", { className: "viewer-title" }, [
                    create("span", { textContent: appState.name }),
                ]),

                create("div", { className: "controls" }, [
                    create("button", { className: "control-btn minimize" }, [
                        createSVG(
                            { height: "20px", viewBox: "0 -960 960 960", width: "20px" },
                            "M240-120v-80h480v80H240Z",
                        ),
                    ]),

                    create("button", { className: "control-btn fullscreen" }, [
                        createSVG(
                            { height: "20px", viewBox: "0 -960 960 960", width: "20px" },
                            "M120-120v-200h80v120h120v80H120Zm520 0v-80h120v-120h80v200H640ZM120-640v-200h200v80H200v120h-80Zm640 0v-120H640v-80h200v200h-80Z",
                        ),
                    ]),

                    create("button", { className: "control-btn close red" }, [
                        createSVG(
                            { height: "20px", viewBox: "0 -960 960 960", width: "20px" },
                            "m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z",
                        ),
                    ]),
                ]),
            ]),

            create("div", { className: "text-container" }, [
                create("div", { className: "text-wrapper" }, [textarea]),
            ]),
        ],
    );

    node.dataset.windowId = windowId;
    node.dataset.id = appState.id;
    node.dataset.title = appState.name;
    node.dataset.is = appState.is;

    return node;
};

export const createSongViewerWindow = (appState, windowId, audioCtx, classGainNode) => {
    const zIndex = 100 + document.querySelectorAll(".application-window").length + 1;
    const coverSrc = appState.albumImage;

    const playIcon = "M320-203v-554l440 277-440 277Z";
    const pauseIcon = "M560-200v-560h160v560H560Zm-320 0v-560h160v560H240Z";

    const formatTime = (seconds) => {
        if (isNaN(seconds)) return "0:00";
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
    };

    const audioElement = create("audio", { className: "audio-element", src: appState.content });
    const currentTimeText = create("span", {
        className: "time-text current-time",
        textContent: "0:00",
    });
    const progressSlider = create("input", {
        type: "range",
        className: "progress-slider",
        min: "0",
        max: "100",
        value: "0",
    });
    const totalDurationText = create("span", {
        className: "time-text total-duration",
        textContent: "0:00",
    });

    const playSvg = createSVG(
        { height: "28px", viewBox: "0 -960 960 960", width: "28px" },
        playIcon,
    );
    const playButton = create("button", { className: "player-btn toggle-play" }, [playSvg]);

    const audioSource = audioCtx.createMediaElementSource(audioElement);
    audioSource.connect(classGainNode);

    function updateProgress() {
        const min = progressSlider.min || 0;
        const max = progressSlider.max || Math.floor(audioElement.duration);
        const value = progressSlider.value;
        const percentage = ((value - min) / (max - min)) * 100;

        progressSlider.style.background = `linear-gradient(to right, #007bff 0%, #007bff ${percentage}%, #21262d ${percentage}%, #21262d 100%)`;
    }

    playButton.addEventListener("click", () => {
        if (audioCtx.state === "suspended") {
            audioCtx.resume();
        }
        if (audioElement.paused) {
            audioElement.play();
        } else {
            audioElement.pause();
        }
    });

    audioElement.addEventListener("play", () => {
        playSvg.innerHTML = `<path d="${pauseIcon}"/>`;
    });

    audioElement.addEventListener("pause", () => {
        playSvg.innerHTML = `<path d="${playIcon}"/>`;
    });

    audioElement.addEventListener("loadedmetadata", () => {
        totalDurationText.textContent = formatTime(audioElement.duration);
        progressSlider.max = Math.floor(audioElement.duration);
    });

    audioElement.addEventListener("timeupdate", () => {
        currentTimeText.textContent = formatTime(audioElement.currentTime);
        if (!progressSlider.dataset.isDragging) {
            progressSlider.value = Math.floor(audioElement.currentTime);
        }
        updateProgress();
    });

    progressSlider.addEventListener("input", () => {
        progressSlider.dataset.isDragging = "true";
        currentTimeText.textContent = formatTime(progressSlider.value);
        updateProgress();
    });

    progressSlider.addEventListener("change", () => {
        audioElement.currentTime = progressSlider.value;
        delete progressSlider.dataset.isDragging;
    });

    audioElement.addEventListener("ended", () => {
        playSvg.innerHTML = `<path d="${playIcon}"/>`;
        progressSlider.value = 0;
        currentTimeText.textContent = "0:00";
    });

    const node = create(
        "div",
        { className: "song-window application-window", style: `z-index: ${+zIndex}` },
        [
            create("div", { className: "top-container" }, [
                create("div", { className: "song-title" }, [
                    create("span", { textContent: appState.name }),
                ]),

                create("div", { className: "controls" }, [
                    create("button", { className: "control-btn minimize" }, [
                        createSVG(
                            { height: "20px", viewBox: "0 -960 960 960", width: "20px" },
                            "M240-120v-80h480v80H240Z",
                        ),
                    ]),
                    create("button", { className: "control-btn fullscreen" }, [
                        createSVG(
                            { height: "20px", viewBox: "0 -960 960 960", width: "20px" },
                            "M120-120v-200h80v120h120v80H120Zm520 0v-80h120v-120h80v200H640ZM120-640v-200h200v80H200v120h-80Zm640 0v-120H640v-80h200v200h-80Z",
                        ),
                    ]),
                    create("button", { className: "control-btn close red" }, [
                        createSVG(
                            { height: "20px", viewBox: "0 -960 960 960", width: "20px" },
                            "m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z",
                        ),
                    ]),
                ]),
            ]),

            create("div", { className: "player-container" }, [
                create("div", { className: "audio-wrapper" }, [
                    audioElement,

                    create("div", { className: "album-art" }, [
                        create("img", {
                            className: "cover-image",
                            src: coverSrc,
                            alt: appState.name,
                        }),
                    ]),

                    create("div", { className: "track-details" }, [
                        create("h3", { className: "track-name", textContent: appState.name }),
                        create("p", {
                            className: "artist-name",
                            textContent: appState.content.artist || "Unknown Artist",
                        }),
                    ]),

                    create("div", { className: "timeline-container" }, [
                        currentTimeText,
                        create("div", { className: "slider-wrapper" }, [progressSlider]),
                        totalDurationText,
                    ]),

                    create("div", { className: "player-controls" }, [playButton]),
                ]),
            ]),
        ],
    );

    node.dataset.windowId = windowId;
    node.dataset.id = appState.id;
    node.dataset.title = appState.name;
    node.dataset.is = appState.is;
    return node;
};

export const createImageViewerWindow = (appState, windowId) => {
    const zIndex = 100 + document.querySelectorAll(".application-window").length + 1;
    const imageSrc = appState.content || "default-image.png";

    const imageWrapper = create("div", { className: "image-wrapper" }, [
        create("img", {
            className: "viewer-image",
            src: imageSrc,
            alt: appState.name,
        }),
    ]);

    for (const i of appState?.analytics ?? []) imageWrapper.append(createAnalytics(...i));

    const node = create(
        "div",
        {
            className: "image-viewer-window application-window",
            style: `z-index: ${zIndex}`,
        },
        [
            create("div", { className: "top-container" }, [
                create("div", { className: "viewer-title" }, [
                    create("span", { textContent: appState.name }),
                ]),

                create("div", { className: "controls" }, [
                    create("button", { className: "control-btn minimize" }, [
                        createSVG(
                            { height: "20px", viewBox: "0 -960 960 960", width: "20px" },
                            "M240-120v-80h480v80H240Z",
                        ),
                    ]),

                    create("button", { className: "control-btn fullscreen" }, [
                        createSVG(
                            { height: "20px", viewBox: "0 -960 960 960", width: "20px" },
                            "M120-120v-200h80v120h120v80H120Zm520 0v-80h120v-120h80v200H640ZM120-640v-200h200v80H200v120h-80Zm640 0v-120H640v-80h200v200h-80Z",
                        ),
                    ]),

                    create("button", { className: "control-btn close red" }, [
                        createSVG(
                            { height: "20px", viewBox: "0 -960 960 960", width: "20px" },
                            "m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z",
                        ),
                    ]),
                ]),
            ]),

            create("div", { className: "image-container" }, [imageWrapper]),
        ],
    );

    node.dataset.windowId = windowId;
    node.dataset.id = appState.id;
    node.dataset.title = appState.name;
    node.dataset.is = appState.is;

    return node;
};

export const createFolderWindow = (appState, windowId, fileSystem, navHistory = null) => {
    const zIndex = 100 + document.querySelectorAll(".application-window").length + 1;

    if (!navHistory) {
        navHistory = { back: [], forward: [] };
    }

    const canGoBack = navHistory.back.length > 0;
    const canGoForward = navHistory.forward.length > 0;

    const node = create(
        "div",
        { className: "folder-window application-window", style: `z-index: ${+zIndex}` },
        [
            create("div", { className: "top-container" }, [
                create("div", { className: "navigators" }, [
                    create("button", { className: "nav-btn back", disabled: !canGoBack }, [
                        createSVG(
                            {
                                height: "24px",
                                viewBox: "0 -960 960 960",
                                width: "24px",
                            },

                            "m480-320 56-56-64-64h168v-80H472l64-64-56-56-160 160 160 160Zm0 240q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z",
                        ),
                    ]),

                    create("button", { className: "nav-btn forward", disabled: !canGoForward }, [
                        createSVG(
                            {
                                height: "24px",
                                viewBox: "0 -960 960 960",
                                width: "24px",
                            },

                            "m480-320 160-160-160-160-56 56 64 64H320v80h168l-64 64 56 56Zm0 240q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z",
                        ),
                    ]),

                    create("div", { className: "path" }),
                ]),

                create("div", { className: "controls" }, [
                    create("button", { className: "control-btn minimize" }, [
                        createSVG(
                            {
                                height: "24px",
                                viewBox: "0 -960 960 960",
                                width: "24px",
                            },

                            "M240-120v-80h480v80H240Z",
                        ),
                    ]),

                    create("button", { className: "control-btn fullscreen" }, [
                        createSVG(
                            {
                                height: "24px",
                                viewBox: "0 -960 960 960",
                                width: "24px",
                            },

                            "M120-120v-200h80v120h120v80H120Zm520 0v-80h120v-120h80v200H640ZM120-640v-200h200v80H200v120h-80Zm640 0v-120H640v-80h200v200h-80Z",
                        ),
                    ]),

                    create("button", { className: "control-btn close red" }, [
                        createSVG(
                            {
                                height: "24px",
                                viewBox: "0 -960 960 960",
                                width: "24px",
                            },

                            "m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z",
                        ),
                    ]),
                ]),
            ]),

            create("div", { className: "files-container" }, [
                create("nav", { className: "system-tree" }),

                create("main", { className: "application-content" }),
            ]),
        ],
    );

    const content = appState.content
        .map((e) => fileSystem.find((j) => j.id === e))
        .filter((e) => e);
    node.querySelector(".application-content").append(...content.map((e) => createAppInWindow(e)));
    const path = findPath(fileSystem, appState.id).slice(1).slice(-3);
    for (const i in path) {
        const pathElement = node.querySelector(".path");
        const id = path[i];
        const pathButton = create("button", {
            className: "path-btn",
            textContent: "Desktop",
        });
        const { name } = fileSystem.find((e) => e.id === id);
        pathButton.textContent = name;
        pathButton.dataset.id = id;
        pathElement.append(pathButton);
        if (i < path.length - 1) {
            const separator = create("span", {
                textContent: "/",
            });

            pathElement.append(separator);
        }
    }
    const favorites = fileSystem.filter((e) => e.fav);
    for (const fav of favorites) {
        const favButton = create("button", {
            className: "tree-item active",
            textContent: fav.name,
        });
        favButton.dataset.id = fav.id;
        node.querySelector(".system-tree").append(favButton);
    }

    node.dataset.windowId = windowId;
    node.dataset.id = appState.id;
    node.dataset.title = appState.name;
    node.dataset.is = appState.is;

    node._navHistory = navHistory;
    return node;
};
