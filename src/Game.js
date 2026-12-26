import DB from "./DB.js";
import {
    create,
    createSVG,
    createAppInWindow,
    topThisWindow,
    sleep,
    createAnalytics,
} from "./Utils.js";
import {
    createFolderWindow,
    createImageViewerWindow,
    createSongViewerWindow,
    createTextViewerWindow,
    createAlertWindow,
    createPasswordPromptWindow,
    createBrowserWindow,
    createSacredTextViewWindow,
} from "./WindowsGeneration.js";

const maleNames = [
    "Liam",
    "Noah",
    "Ethan",
    "James",
    "Lucas",
    "Benjamin",
    "Daniel",
    "Henry",
    "Jack",
    "Owen",
    "Caleb",
    "Nathan",
    "Aaron",
    "Marcus",
    "Tyler",
    "Isaac",
    "Julian",
    "Mateo",
    "Adrian",
    "Kevin",
    "Sam",
    "Dylan",
    "Omar",
    "Eli",
];
const femaleNames = [
    "Emma",
    "Olivia",
    "Sophia",
    "Mia",
    "Ava",
    "Charlotte",
    "Amelia",
    "Grace",
    "Chloe",
    "Ella",
    "Hannah",
    "Maya",
    "Leah",
    "Nora",
    "Priya",
    "Lily",
    "Zara",
    "Megan",
    "Rachel",
    "Isabel",
    "Naomi",
    "Tessa",
    "Alicia",
    "Jenna",
];
const lastNames = [
    "Morgan",
    "Smith",
    "Johnson",
    "Brown",
    "Davis",
    "Wilson",
    "Taylor",
    "Anderson",
    "Thomas",
    "Jackson",
    "White",
    "Harris",
    "Martin",
    "Clark",
    "Lewis",
    "Walker",
    "Young",
    "Hall",
    "Allen",
    "King",
    "Reyes",
    "Nguyen",
    "Patel",
    "Kim",
    "Foster",
    "Bennett",
    "Coleman",
    "Ortiz",
    "Hughes",
    "Brooks",
    "Murphy",
    "Cooper",
    "Reed",
    "Bailey",
    "Rivera",
    "Cohen",
    "Price",
    "Ward",
    "Flynn",
    "Shaw",
];

const defaultNPCDialogue = {
    "100": { "player_choices": [{ "text": "Hi", "next_node": "200" }] },
    "200": {
        "npc_responses": [
            "hey, who is this?",
            "do i know you?",
            "i think you've got the wrong person",
            "sorry, who's this? i don't recognize this account",
            "uh, hi? do we know each other?",
        ],
        "player_choices": [
            { "text": "Sorry, this is Zoe. Just trying to meet new people", "next_node": "300" },
            { "text": "Honestly? I found your profile completely at random", "next_node": "400" },
            { "text": "Never mind, sorry", "next_node": "900" },
        ],
    },
    "300": {
        "npc_responses": [
            "you message random people for fun?",
            "that's kinda weird",
            "ok not gonna lie, that's a little strange",
            "huh. wasn't expecting that",
            "wow. ok. that's a new one",
        ],
        "player_choices": [
            { "text": "I get lonely sometimes", "next_node": "310" },
            { "text": "Yeah. Thought I'd try something different", "next_node": "320" },
            { "text": "Forget it, sorry for bothering you", "next_node": "900" },
        ],
    },
    "310": {
        "npc_responses": [
            "i get it, but that's not really how people meet",
            "there are better ways to meet people, y'know",
            "lonely or not, this is kinda awkward",
            "i mean... i feel that, but this is a weird way to go about it",
        ],
        "player_choices": [
            { "text": "You're right", "next_node": "800" },
            { "text": "Can we just talk for a minute?", "next_node": "500" },
        ],
    },
    "320": {
        "npc_responses": [
            "different isn't always good",
            "and you thought someone would actually answer?",
            "well. i guess i'm answering",
            "bold strategy. i'll give you that",
        ],
        "player_choices": [
            { "text": "Honestly didn't think it'd work", "next_node": "330" },
            { "text": "Worth a shot. Got a minute to talk?", "next_node": "500" },
        ],
    },
    "330": {
        "npc_responses": [
            "lucky you",
            "idk why i'm still replying",
            "you caught me bored",
            "i've got nothing else going on, so you got lucky",
        ],
        "player_choices": [
            { "text": "Well, I'm glad you did", "next_node": "600" },
            { "text": "Never mind. Have a good one", "next_node": "800" },
        ],
    },
    "400": {
        "npc_responses": [
            "you WHAT",
            "you just message random strangers??",
            "that's creepy",
            "yeah no",
            "ok that's actually kind of unsettling",
        ],
        "player_choices": [
            { "text": "Sorry. I'll stop", "next_node": "900" },
            { "text": "It's harmless, come on", "next_node": "410" },
        ],
    },
    "410": {
        "npc_responses": [
            "not from where i'm sitting",
            "you're making me uncomfortable",
            "please stop messaging me",
            "i'm done with this",
        ],
        "player_choices": [
            { "text": "Ok. Sorry", "next_node": "900" },
            { "text": "Wait, one question", "next_node": "420" },
        ],
    },
    "420": { "npc_responses": ["no.", "blocked", "...", "message all you want, i won't see it"] },
    "500": {
        "npc_responses": [
            "one minute. that's it",
            "fine. go ahead",
            "you've got like thirty seconds",
            "ok, i'm listening. make it quick",
        ],
        "player_choices": [
            { "text": "What's your name?", "next_node": "510" },
            { "text": "What are you up to?", "next_node": "520" },
            { "text": "Actually, never mind", "next_node": "800" },
        ],
    },
    "510": {
        "npc_responses": [
            "not telling a stranger that",
            "nice try",
            "i don't give out personal info to people i don't know",
            "yeah, not happening",
        ],
        "player_choices": [
            { "text": "Fair enough", "next_node": "800" },
            { "text": "That's understandable", "next_node": "600" },
        ],
    },
    "520": {
        "npc_responses": [
            "watching something",
            "trying to relax",
            "working, actually",
            "none of your business. just chilling",
            "just got home, honestly. doing nothing",
        ],
        "player_choices": [
            { "text": "Hope I'm not interrupting", "next_node": "610" },
            { "text": "Sounds nice", "next_node": "600" },
        ],
    },
    "600": {
        "npc_responses": [
            "you're less weird than i thought",
            "still wouldn't recommend messaging strangers tho",
            "you seem ok",
            "ok you're not as bad as i expected",
        ],
        "player_choices": [
            { "text": "Maybe we can talk again sometime?", "next_node": "700" },
            { "text": "Thanks for talking to me", "next_node": "800" },
        ],
    },
    "610": {
        "npc_responses": ["a little yeah", "kinda", "it's fine", "a bit, but it's ok"],
        "player_choices": [
            { "text": "I'll let you get back to it", "next_node": "800" },
            { "text": "Would it be ok if I messaged you again sometime?", "next_node": "700" },
        ],
    },
    "700": {
        "npc_responses": [
            "maybe",
            "we'll see",
            "no promises",
            "if you message again and don't make it weird",
            "depends. don't make it weird and we'll see",
        ],
        "player_choices": [{ "text": "Deal", "next_node": "800" }],
    },
    "800": {
        "npc_responses": [
            "take care",
            "have a good one",
            "see ya... maybe",
            "bye",
            "ok, take care",
        ],
    },
    "900": {
        "npc_responses": [
            "bye",
            "good luck",
            "pls stop messaging random people",
            "ok. bye",
            "take care, i guess",
        ],
    },
};
const storyRelatedNPCDialogue = {
    "100": { "player_choices": [{ "text": "Hi", "next_node": "200" }] },
    "200": {
        "npc_responses": ["hey. random message, do i know you?"],
        "player_choices": [
            {
                "text": "I'm a close friend of your girlfriend. I haven't been able to reach her in days. Do you know where she is?",
                "next_node": "300",
            },
            {
                "text": "Sorry, this is sudden but I need your help. It's urgent",
                "next_node": "400",
            },
        ],
    },
    "300": {
        "npc_responses": ["that's weird, she's never mentioned you. what's your name?"],
        "player_choices": [
            { "text": "Zoe", "next_node": "800" },
            { "text": "I'd rather not say until I know she's safe", "next_node": "500" },
        ],
    },
    "400": {
        "npc_responses": [
            "urgent how? you're being really vague. who are you and why are you messaging me about her?",
        ],
        "player_choices": [
            { "text": "Sorry, I'm panicking. It's Zoe", "next_node": "700" },
            { "text": "I can't explain over chat. Just tell me where she is", "next_node": "600" },
        ],
    },
    "500": {
        "npc_responses": [
            "yeah, that's super sketchy. i'm not telling a stranger anything. are you gonna tell me who you are or not?",
        ],
        "player_choices": [
            { "text": "Wait, sorry! It's Zoe. Please just listen", "next_node": "800" },
            {
                "text": "Why do you need my name so badly? I just need to know she's okay",
                "next_node": "900",
            },
        ],
    },
    "600": {
        "npc_responses": [
            "you're demanding my girlfriend's location and you won't say who you are or why. you realize how that sounds?",
        ],
        "player_choices": [
            { "text": "Okay, I'll slow down. I'm just worried. I'm Zoe", "next_node": "700" },
            { "text": "If you actually cared about her you'd just answer", "next_node": "650" },
        ],
    },
    "650": {
        "npc_responses": [
            "wow. don't guilt trip me when you're the one being creepy. i'm not doing this",
        ],
        "player_choices": [
            { "text": "That was out of line, sorry. I'm her friend, Zoe", "next_node": "700" },
            { "text": "Are you going to help me or not?", "next_node": "675" },
        ],
    },
    "675": {
        "npc_responses": ["my thumb is literally on the block button. give me one reason not to"],
        "player_choices": [
            {
                "text": "Wait, please don't. I'm Zoe, we've been close for years",
                "next_node": "700",
            },
        ],
    },
    "700": {
        "npc_responses": ["ok... Zoe. why didn't you start with that? what's actually going on?"],
        "player_choices": [
            {
                "text": "I haven't been able to reach her in days and I'm scared something happened",
                "next_node": "800",
            },
            { "text": "I can't get into it over chat. Have you seen her?", "next_node": "900" },
        ],
    },
    "800": {
        "npc_responses": ["i really hope this is a joke. if it's not, you've got the wrong person"],
        "player_choices": [
            { "text": "What do you mean? Why?", "next_node": "1000" },
            { "text": "Do I sound like I'm joking?", "next_node": "850" },
        ],
    },
    "850": {
        "npc_responses": ["you sound like someone messing with me and doing a bad job of it"],
        "player_choices": [
            {
                "text": "Sorry, I'm just stressed. What did you mean, wrong person?",
                "next_node": "1000",
            },
        ],
    },
    "900": {
        "npc_responses": ["you won't give me a straight answer. major stalker vibes rn"],
        "player_choices": [
            {
                "text": "No, I swear, it's Zoe. I'm freaking out because she never ignores me",
                "next_node": "800",
            },
            {
                "text": "I just have a really bad feeling something happened to her",
                "next_node": "950",
            },
        ],
    },
    "950": {
        "npc_responses": [
            "if you really think something happened, call the police. don't harass me while hiding stuff",
        ],
        "player_choices": [
            {
                "text": "You're right, I'm handling this badly. I'm her friend, Zoe. Please",
                "next_node": "800",
            },
            { "text": "You're wasting my time", "next_node": "975" },
        ],
    },
    "975": {
        "npc_responses": [
            "wasting YOUR time? you messaged me out of nowhere like a psycho. give me a name or bye",
        ],
        "player_choices": [
            { "text": "Look, I'm sorry. I'm Zoe. Just tell me if she's there", "next_node": "800" },
        ],
    },
    "1000": {
        "npc_responses": [
            "because my girlfriend Chloe is sitting right next to me. and she has no idea who 'Zoe' is",
        ],
    },
};

const Random = {
    _prng(seed) {
        let t = seed + 0x6d2b79f5;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },

    _next(seed) {
        if (seed === undefined || seed === null) {
            return Math.random();
        }
        return this._prng(seed);
    },

    chance(chance, seed) {
        return this._next(seed) < chance;
    },

    int(min, max, seed) {
        return Math.floor(this._next(seed) * (max - min + 1)) + min;
    },

    darkWord(length = 9, seed) {
        const prefixConsonants = [
            "v",
            "z",
            "x",
            "k",
            "th",
            "sh",
            "r",
            "n",
            "g",
            "m",
            "kr",
            "zh",
            "xth",
            "kz",
        ];
        const coldVowels = ["i", "e", "u", "y"];
        const suffixConsonants = ["th", "k", "m", "z", "x", "sh", "rth", "nd"];

        let result = "";
        let currentSeed = seed;

        let syllableState = 0;

        while (result.length < length) {
            const r = this._next(currentSeed);
            let nextChunk = "";

            if (syllableState === 0) {
                nextChunk = prefixConsonants[Math.floor(r * prefixConsonants.length)];
                syllableState = 1;
            } else if (syllableState === 1) {
                nextChunk = coldVowels[Math.floor(r * coldVowels.length)];
                syllableState = 2;
            } else {
                nextChunk = suffixConsonants[Math.floor(r * suffixConsonants.length)];
                syllableState = 0;
            }

            result += nextChunk;

            if (currentSeed !== undefined && currentSeed !== null) {
                currentSeed = Math.floor(r * 2147483647);
            }
        }

        return result.substring(0, length);
    },

    name(firstNames, lastNames, seed) {
        const seed1 = seed !== undefined && seed !== null ? seed : undefined;
        const seed2 = seed !== undefined && seed !== null ? seed + 1 : undefined;

        const first = firstNames[Math.floor(this._next(seed1) * firstNames.length)];
        const last = lastNames[Math.floor(this._next(seed2) * lastNames.length)];
        return `${first} ${last}`;
    },
};

function buildCalendar(calMonthYear, calDaysContainer, date) {
    calDaysContainer.innerHTML = "";

    const year = date.getFullYear();
    const month = date.getMonth();

    const monthNames = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
    ];
    calMonthYear.textContent = `${monthNames[month]} ${year}`;

    const daysOfWeek = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
    daysOfWeek.forEach((day) => {
        const dayHeadNode = create("span", {
            className: "cal-head",
            textContent: day,
        });
        calDaysContainer.appendChild(dayHeadNode);
    });

    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const prevTotalDays = new Date(year, month, 0).getDate();

    for (let i = firstDayIndex - 1; i >= 0; i--) {
        const prevDayNode = create("span", {
            className: "cal-blur",
            textContent: prevTotalDays - i,
        });
        calDaysContainer.appendChild(prevDayNode);
    }

    const realToday = new Date();

    for (let day = 1; day <= totalDays; day++) {
        let classList = "";
        if (
            day === realToday.getDate() &&
            month === realToday.getMonth() &&
            year === realToday.getFullYear()
        ) {
            classList = "cal-today";
        }

        const currentDayNode = create("span", {
            className: classList,
            textContent: day,
        });

        calDaysContainer.appendChild(currentDayNode);
    }

    const totalSlots = 42;
    const currentSlots = firstDayIndex + totalDays;
    const nextMonthDaysNeeded = totalSlots - currentSlots;

    for (let i = 1; i <= nextMonthDaysNeeded; i++) {
        const nextDayNode = create("span", {
            className: "cal-blur",
            textContent: i,
        });
        calDaysContainer.appendChild(nextDayNode);
    }
}

function isColliding(el1, el2) {
    const a = el1.getBoundingClientRect();
    const b = el2.getBoundingClientRect();

    return !(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom);
}

const preloadImage = (src) =>
    new Promise((resolve) => {
        const img = new Image();
        img.src = src;
        img.onload = () => resolve(src);
        img.onerror = () => resolve(src);
    });

const preloadAudio = (src) =>
    new Promise((resolve) => {
        const audio = new Audio();
        audio.src = src;
        audio.oncanplaythrough = () => resolve(src);
        audio.onerror = () => resolve(src);
    });

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
const gainNode = audioCtx.createGain();
gainNode.connect(audioCtx.destination);

const loadAudioBuffer = async (src) => {
    const response = await fetch(src);
    const arrayBuffer = await response.arrayBuffer();
    return await audioCtx.decodeAudioData(arrayBuffer);
};

const audioBuffers = {
    glitch: await loadAudioBuffer("assets/audios/glitch.wav"),
    computerHum: await loadAudioBuffer("assets/audios/computer-hum.mp3"),
    mouseClick: await loadAudioBuffer("assets/audios/mouse-click.mp3"),
    keyPress: await loadAudioBuffer("assets/audios/key-press.mp3"),
};

const images = {
    wallpaper: "assets/backgrounds/lava.png",
    computerImage: "assets/icons/computer.png",
    orcaBrowser: "assets/icons/orca.png",
    recycleBin: "assets/icons/recycle bin.png",
    folder: "assets/icons/folder.png",
    image: "assets/icons/image.png",

    media: "assets/icons/media.png",
    text: "assets/icons/notepad.png",

    _alert: "assets/icons/alert.png",

    defaultAlbumImage: "assets/images/default-album.png",

    bird1: "assets/photos/bird-1.png",
    bird2: "assets/photos/bird-2.png",
    fire: "assets/photos/fire.png",
    park: "assets/photos/park.png",
    travel: "assets/photos/travel.png",

    zoe: "assets/photos/zoe.png",
    dex: "assets/photos/dex.png",

    crash: "assets/photos/crash.png",
    alteredCrash: "assets/photos/altered-crash.png",
};

const audios = {
    spellbound: "assets/audios/spellbound.mp3",
    phantomFromSpace: "assets/audios/phantom_from_space.mp3",
};

await Promise.all([
    ...Object.values(images).map(preloadImage),
    ...Object.values(audios).map(preloadAudio),
]);

const playSound = (buffer, targetVolume = 1.0, fadeDuration = 0, isLooping = false) => {
    if (audioCtx.state === "suspended") {
        audioCtx.resume();
    }

    const source = audioCtx.createBufferSource();
    source.buffer = buffer;

    source.loop = isLooping;

    const gainNode = audioCtx.createGain();

    if (fadeDuration > 0) {
        gainNode.gain.setValueAtTime(0.0001, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(targetVolume, audioCtx.currentTime + fadeDuration);
    } else {
        gainNode.gain.value = targetVolume;
    }

    source.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    source.start(0);

    return source;
};

const createTaskbarApp = (data) => {
    const node = create("div", { className: "taskbar-app" }, [
        create("img", {
            className: "app-icon",
            src: data.is === "folder" ? images.folder : data.icon,
        }),
        create("div", { className: "app-outline" + (data.content.length ? " opened" : "") }),
    ]);
    node.dataset.is = data.is;
    return node;
};

const createApp = (data) => {
    const node = create("div", { className: "app" }, [
        create("img", {
            className: "app-icon",
            src: data.icon,
        }),

        create("span", {
            className: "app-name",
            textContent: data.name,
        }),
    ]);
    node.dataset.id = data.id;
    return node;
};

export default class Game {
    SYSTEM_DIALOG = { icon: images._alert, is: "systemDialog" };

    uniqueUpdate() {
        return this.uniqueCounter++;
    }

    getGridKey(app) {
        let gx = Math.round(parseFloat(app.style.left) / this.gridWidth);
        let gy = Math.round(parseFloat(app.style.top) / this.gridHeight);

        gx = Math.max(0, Math.min(this.cols - 1, gx));
        gy = Math.max(0, Math.min(this.rows - 1, gy));

        return `${gx},${gy}`;
    }

    removeAppFromTaskbarContent(windowId) {
        this.state.taskbar = this.state.taskbar.filter((item) => {
            item.content = item.content.filter((id) => id !== windowId);
            return item.pinned || item.content.length > 0;
        });
    }
    updateTaskbarPrograms() {
        const topWindowType = [...document.querySelectorAll(".application-window")]
            .filter((e) => !e.classList.contains("minimize"))
            .reduce((a, c) => ((+a?.style.zIndex || 0) > (+c?.style.zIndex || 0) ? a : c), null)
            ?.dataset.is;

        const newTaskBar = [];
        for (const obj of this.state.taskbar) {
            const taskbarApp = createTaskbarApp(obj);
            if (taskbarApp.dataset.is === topWindowType) {
                taskbarApp.classList.add("active");
            }
            newTaskBar.push(taskbarApp);
        }
        this.taskbarPrograms.replaceChildren(...newTaskBar);
    }

    spawnTaskBarApp(appState, windowId) {
        const taskbarApp = this.state.taskbar.find((e) => e.is === appState.is);
        if (taskbarApp) {
            taskbarApp.content.push(windowId);
        } else {
            this.state.taskbar.push({
                id: null,
                content: [windowId],
                icon: appState.icon,
                is: appState.is,
                orderIndex: this.state.taskbar.length + 1,
            });
        }
    }

    centerWindow(_window) {
        const widthPercent = (_window.offsetWidth / this.desktop.clientWidth) * 100;
        const heightPercent = (_window.offsetHeight / this.desktop.clientHeight) * 100;

        const leftPercent = (100 - widthPercent) / 2;
        const topPercent = (100 - heightPercent) / 2;

        _window.style.position = "absolute";
        _window.style.left = `${leftPercent}%`;
        _window.style.top = `${topPercent}%`;
    }

    async closeWindow(_window) {
        if (_window.dataset.is === "folder") {
            await this.updateProgresses({ name: "FILE_CLOSE", event: +_window.dataset.id });
        }
        if (+_window.dataset.id === -1000) this.sacredViewModeSet(false);
        _window.remove();
        this.removeAppFromTaskbarContent(+_window.dataset.windowId);
        this.updateTaskbarPrograms();
    }

    async appExecute(app, isTaskbar, navType) {
        const appState = this.state.fileSystem.find((e) => e.id == +app.dataset.id);
        if (appState) {
            this.container.classList.add("loading");
            await sleep(Random.int(100, 1000));
            this.container.classList.remove("loading");

            if (true) {
                const _window = isTaskbar ? false : app.closest(".folder-window");

                if (_window) {
                    const currentAppParentApp = this.state.fileSystem.find(
                        (e) => this.isDir(e.is) && e.content.includes(appState.id),
                    );
                    if (currentAppParentApp.recycleBin) {
                        const windowId = this.uniqueUpdate();
                        const _window = createAlertWindow(
                            this.SYSTEM_DIALOG,
                            appState.name,
                            windowId,
                        );
                        this.desktop.append(_window);
                        this.centerWindow(_window);
                        this.spawnTaskBarApp(this.SYSTEM_DIALOG, windowId);
                        this.updateTaskbarPrograms();
                        return;
                    }
                }

                const windowId = this.uniqueUpdate();

                if (appState.secure) {
                    let _window = null;
                    try {
                        await new Promise((resolve, reject) => {
                            _window = createPasswordPromptWindow(
                                this.SYSTEM_DIALOG,
                                appState.password,
                                appState.name,
                                windowId,
                                resolve,
                                reject,
                            );
                            this.desktop.append(_window);
                            this.centerWindow(_window);
                            this.spawnTaskBarApp(this.SYSTEM_DIALOG, windowId);
                            this.updateTaskbarPrograms();
                        });
                        this.closeWindow(_window);
                        return;
                    } catch (e) {
                        this.closeWindow(_window);
                        return;
                    }
                }

                if (!_window || appState.is !== "folder") {
                    let el = null;
                    if (this.isDir(appState.is)) {
                        if (appState.is === "folder") {
                            el = createFolderWindow(appState, windowId, this.state.fileSystem);
                            this.desktop.append(el);
                        } else {
                            el = createRecycleBinWindow(appState, windowId, this.state.fileSystem);
                            this.desktop.append(el);
                        }
                    } else if (appState.is === "image") {
                        el = createImageViewerWindow(appState, windowId);
                        this.desktop.append(el);
                    } else if (appState.is === "audio") {
                        el = createSongViewerWindow(appState, windowId, audioCtx, gainNode);
                        this.desktop.append(el);
                    } else if (appState.is === "text") {
                        el = !appState.isSacred
                            ? createTextViewerWindow(appState, windowId)
                            : createSacredTextViewWindow(appState, windowId, this);
                        this.desktop.append(el);
                    } else if (appState.is === "orcaBrowser") {
                        el = createBrowserWindow(appState, windowId, this);
                        this.desktop.append(el);
                    }
                    if (el) {
                        topThisWindow(el);
                        this.centerWindow(el);
                        this.spawnTaskBarApp(appState, windowId);
                        if (appState.is === "folder") {
                            await this.updateProgresses({ name: "FILE_OPEN" });
                        }
                    }
                } else {
                    const originalWindowId = _window.dataset.windowId;
                    const originalStyle = _window.style;

                    if (!navType || navType === -1) {
                        const navAppId = _window._navHistory.back.at(-1);
                        if (navAppId !== appState.id) {
                            if (!navType) {
                                _window._navHistory.back.push(+_window.dataset.id);
                                _window._navHistory.forward = [];
                            } else {
                                _window._navHistory.forward.push(+_window.dataset.id);
                            }
                        }
                    } else if (navType === 1) {
                        const navAppId = _window._navHistory.forward[0];
                        if (navAppId !== appState.id) {
                            _window._navHistory.back.push(+_window.dataset.id);
                        }
                    }
                    const newWindow = createFolderWindow(
                        appState,
                        originalWindowId,
                        this.state.fileSystem,
                        _window._navHistory,
                    );
                    newWindow.style = originalStyle.cssText;
                    _window.replaceWith(newWindow);
                }
            }

            this.updateTaskbarPrograms();

            if (appState.isSacred) this.sacredViewModeSet(true);
        }
    }

    isDir(is) {
        return is === "folder";
    }

    getFreeSpace() {
        const occupied = this.getOccupiedSet([]);
        const result = this.findNearestEmpty(0, 0, occupied);

        const gx = result.x;
        const gy = result.y;

        return {
            style: `left: ${gx * this.gridWidth}%; top: ${gy * this.gridHeight}%;`,
            gx,
            gy,
        };
    }

    moveFileToFolder(app, _targetId, data) {
        const currentAppId = +app.dataset.id;
        const targetApp = this.state.fileSystem.find((e) => e.id === _targetId);

        if (this.isDir(targetApp.is)) {
            const currentApp = this.state.fileSystem.find((e) => e.id === currentAppId);
            if (_targetId === 1) {
                if (!data) {
                    data = this.getFreeSpace();
                }
                currentApp.grid = { x: data.gx, y: data.gy };
            }
            const currentAppParentApp = this.state.fileSystem.find(
                (e) => this.isDir(e.is) && e.content.includes(currentAppId),
            );
            currentAppParentApp.content = currentAppParentApp.content.filter(
                (e) => e !== currentAppId,
            );
            targetApp.content.push(currentAppId);

            this.desktop.querySelector(`[data-id="${app.dataset.id}"]:not(.ghost)`)?.remove();
            if (_targetId === 1) {
                const newApp = createApp(currentApp);
                newApp.style = data.style;
                newApp.dataset.gridX = data.gx;
                newApp.dataset.gridY = data.gy;
                this.desktop.append(newApp);
            }
            const openedWindows = [...document.querySelectorAll(".application-window")];
            for (const openedWindow of openedWindows) {
                if (+openedWindow.dataset.id === _targetId) {
                    const newInApp = createAppInWindow(currentApp);
                    openedWindow.querySelector(".application-content").append(newInApp);
                }
            }
        }
    }

    async startDiscoFreeze(duration = 500) {
        this.container.classList.add("glitch");

        let running = true;
        let lastFilter = -Infinity;
        const startTime = performance.now();

        const tick = (now) => {
            if (!running) return;

            const elapsed = now - startTime;
            if (elapsed >= duration) {
                this.cleanupDisco();
                return;
            }

            const x = (Math.random() - 0.5) * 10;
            const y = (Math.random() - 0.5) * 10;
            this.container.style.transform = `translate3d(${x}px, ${y}px, 0)`;

            if (now - lastFilter >= 80) {
                lastFilter = now;
                const hue = Math.random() * 360;
                const invert = Math.random() > 0.85 ? 1 : 0;
                const saturate = 1 + Math.random() * 2;
                this.container.style.filter = `hue-rotate(${hue}deg) ${invert ? "invert(1)" : ""} saturate(${saturate})`;
            }

            requestAnimationFrame(tick);
        };

        requestAnimationFrame(tick);

        await sleep(duration);
        running = false;
        this.cleanupDisco();
    }

    cleanupDisco() {
        this.container.classList.remove("glitch");
        this.container.style.transform = "";
        this.container.style.filter = "";
    }

    async saveGame(isClosing) {
        const obj = {
            gameStartTime: this.gameStartTime.getTime(),
            gameTime: this.gameTime.getTime(),
            uniqueCounter: this.uniqueCounter,
            pendingEvents: this.pendingEvents,
            internalAnalyticRefs: this.internalAnalyticRefs,
            externalAnalyticRefs: this.externalAnalyticRefs,
            progresses: this.progresses,
            dynamicDB: this.dynamicDB,
            browserHistory: this.browserHistory,
            kithChatAccount: this.kithChatAccount,
            fileSystem: this.state.fileSystem.map(({ icon, ...rest }) => rest),
            internet: this.state.internet,
            systemVolume: this.state.systemVolume,
        };
        await window.gameStorage.save(obj, isClosing);
    }

    constructor(loadedData, quitDesktop) {
        this.loaded = !!loadedData;
        this.quitDesktop = quitDesktop;
        this.running = true;

        this.consoleLog = document.getElementById("console-log");
        this.container = document.getElementById("gameScreen");
        this.desktop = document.getElementById("desktop");
        this.taskbar = document.getElementById("taskbar");
        this.taskbarPrograms = document.getElementById("taskbar-programs");

        this.gameStartTime = new Date(loadedData?.gameStartTime ?? Date.now());
        this.gameTime = new Date(loadedData?.gameTime ?? this.gameStartTime);

        this.uniqueCounter = loadedData?.uniqueCounter ?? 1000;

        this.pendingEvents = loadedData?.pendingEvents ?? [];

        this.internalAnalyticRefs = loadedData?.internalAnalyticRefs ?? {
            zoe: Random.darkWord(),
            dex: Random.darkWord(),
            greenTransformer: Random.darkWord(),
            crashCar: Random.darkWord(),
            desktopPerson: Random.darkWord(),
        };

        this.externalAnalyticRefs = loadedData?.externalAnalyticRefs ?? {};

        this.progresses = loadedData?.progresses ?? {
            scriptureStage: 0,
            foundScripture: 0,
            enabledInternet: 0,
            madePersonOnline: 0,
        };
        this.dynamicDB = loadedData?.dynamicDB ?? {};

        this.browserHistory = loadedData?.browserHistory ?? [
            {
                id: this.uniqueUpdate(),
                title: "Federal Registry for Missing Individuals - FRMI",
                url: "frmi.gov",
                ago: 3,
                created: null,
            },
            {
                id: this.uniqueUpdate(),
                title: "Federal Registry for Missing Individuals - FRMI",
                url: "frmi.gov",
                ago: 4,
                created: null,
            },
            { id: this.uniqueUpdate(), title: "WikiX", url: "wikix.org", ago: 5, created: null },
            {
                id: this.uniqueUpdate(),
                title: "KithChat",
                url: "kithchat.com",
                ago: 6,
                created: null,
            },
            {
                id: this.uniqueUpdate(),
                title: "KithChat",
                url: "kithchat.com",
                ago: 7,
                created: null,
            },
            {
                id: this.uniqueUpdate(),
                title: "KithChat - Dex",
                url: "kithchat.com",
                ago: 7,
                created: null,
            },
            {
                id: this.uniqueUpdate(),
                title: "KithChat",
                url: "kithchat.com",
                ago: 8,
                created: null,
            },
            {
                id: this.uniqueUpdate(),
                title: "KithChat - Dex",
                url: "kithchat.com",
                ago: 8,
                created: null,
            },
            {
                id: this.uniqueUpdate(),
                title: "KithChat - Dex",
                url: "kithchat.com",
                ago: 8,
                created: null,
            },
        ];

        this.sacredViewCount = 0;
        this.kithChatAccount = loadedData?.kithChatAccount ?? null;

        this.cols = 14;
        this.rows = 7;

        this.gridWidth = 100 / this.cols;
        this.gridHeight = 100 / this.rows;

        this.state = {
            fileSystem: loadedData?.fileSystem.map((e) => ({
                ...e,
                icon: images[e._icon ?? e.is],
            })) ?? [
                {
                    id: 0,
                    grid: { x: 0, y: 0 },
                    name: "System",
                    is: "folder",
                    icon: images.computerImage,
                    _icon: "computerImage",
                    content: [1, 2, 3, 4, 5, 6],
                },

                {
                    id: 1,
                    grid: { x: 0, y: 0 },
                    name: "Desktop",
                    originalName: "Desktop",
                    fav: true,
                    is: "folder",
                    icon: images.computerImage,
                    _icon: "computerImage",

                    content: [0, 7, 8, 9, 12, 13, 20, -700],
                    analytics: [54.5, 66.6, 11.3, 45.6, this.internalAnalyticRefs.desktopPerson],
                },
                {
                    id: -999,
                    name: "hidden files",
                    is: "folder",
                    icon: images.folder,
                    content: [-1000],
                },
                {
                    id: -1000,
                    grid: { x: 0, y: 5 },
                    name: "scripture",
                    is: "text",
                    isSacred: true,
                    content: [
                        {
                            "text": "============================================================",
                            "line": 0,
                        },
                        { "text": "THE PRIME SCRIPTURE", "line": 1 },
                        {
                            "text": "============================================================",
                            "line": 2,
                        },
                        { "text": "", "line": 3 },
                        { "text": "Before the First Dawn, all things were Named.", "line": 4 },
                        { "text": "", "line": 5 },
                        { "text": "That which possesses a Name possesses Form.", "line": 6 },
                        { "text": "That which possesses Form possesses Place.", "line": 7 },
                        { "text": "That which possesses Place may be altered by the", "line": 8 },
                        { "text": "Bearer of this Scripture.", "line": 9 },
                        { "text": "", "line": 10 },
                        {
                            "text": "============================================================",
                            "line": 11,
                        },
                        {
                            "text": "---------------------- FIRST LAW ---------------------------",
                            "line": 12,
                        },
                        {
                            "text": "============================================================",
                            "line": 13,
                        },
                        { "text": "", "line": 14 },
                        { "text": "The Bearer shall remain beyond revision.", "line": 15 },
                        { "text": "", "line": 16 },
                        { "text": "When reality is altered, memory, history, and", "line": 17 },
                        { "text": "causality shall realign themselves around the", "line": 18 },
                        { "text": "new truth.", "line": 19 },
                        { "text": "", "line": 20 },
                        { "text": "Realignment shall not be swift.", "line": 21 },
                        { "text": "Realignment shall not be flawless.", "line": 22 },
                        { "text": "", "line": 23 },
                        { "text": "Only the Bearer shall remember what existed", "line": 24 },
                        { "text": "before the alteration.", "line": 25 },
                        { "text": "", "line": 26 },
                        {
                            "text": "============================================================",
                            "line": 27,
                        },
                        {
                            "text": "---------------------- SECOND LAW --------------------------",
                            "line": 28,
                        },
                        {
                            "text": "============================================================",
                            "line": 29,
                        },
                        { "text": "", "line": 30 },
                        { "text": "To invoke change, inscribe a Decree beneath this", "line": 31 },
                        { "text": "Scripture.", "line": 32 },
                        { "text": "", "line": 33 },
                        { "text": "Reality shall interpret the written intent and", "line": 34 },
                        { "text": "enact the nearest perfect realization.", "line": 35 },
                        { "text": "", "line": 36 },
                        { "text": "Not every decree shall reshape the Weave.", "line": 37 },
                        { "text": "Not every decree shall bind reality.", "line": 38 },
                        { "text": "", "line": 39 },
                        {
                            "text": "============================================================",
                            "line": 40,
                        },
                        {
                            "text": "---------------------- THIRD LAW ---------------------------",
                            "line": 41,
                        },
                        {
                            "text": "============================================================",
                            "line": 42,
                        },
                        { "text": "", "line": 43 },
                        { "text": "No Decree is without consequence.", "line": 44 },
                        { "text": "", "line": 45 },
                        { "text": "The Weave remembers every alteration.", "line": 46 },
                        { "text": "", "line": 47 },
                        { "text": "Though the Bearer stands beyond revision,", "line": 48 },
                        { "text": "the burden of change shall not pass unnoticed.", "line": 49 },
                        { "text": "", "line": 50 },
                        {
                            "text": "============================================================",
                            "line": 51,
                        },
                        {
                            "text": "---------------------- DECREES -----------------------------",
                            "line": 52,
                        },
                        {
                            "text": "============================================================",
                            "line": 53,
                        },
                        { "text": "", "line": 54 },
                        { "text": "UNMAKE [NAME]", "line": 55 },
                        { "text": "", "line": 56 },
                        { "text": "The designated existence shall be unbound from", "line": 57 },
                        { "text": "Creation.", "line": 58 },
                        { "text": "", "line": 59 },
                        { "text": "History shall reshape itself to conceal the", "line": 60 },
                        { "text": "absence.", "line": 61 },
                        { "text": "", "line": 62 },
                        {
                            "text": "------------------------------------------------------------",
                            "line": 63,
                        },
                        { "text": "", "line": 64 },
                        { "text": "ENTHRONE [NAME_A] WITHIN [NAME_B]", "line": 65 },
                        { "text": "", "line": 66 },
                        { "text": "The first existence shall be relocated into the", "line": 67 },
                        { "text": "second.", "line": 68 },
                        { "text": "", "line": 69 },
                        { "text": "Distance, barriers, and circumstance possess", "line": 70 },
                        { "text": "no authority over this decree.", "line": 71 },
                        { "text": "", "line": 72 },
                        {
                            "text": "------------------------------------------------------------",
                            "line": 73,
                        },
                        { "text": "", "line": 74 },
                        { "text": "DECREE [NAME] AS [FORM]", "line": 75 },
                        { "text": "", "line": 76 },
                        { "text": "The nature of the designated existence shall be", "line": 77 },
                        { "text": "rewritten.", "line": 78 },
                        { "text": "", "line": 79 },
                        { "text": "Form, attribute, state, appearance, quantity,", "line": 80 },
                        { "text": "and condition may all be altered.", "line": 81 },
                        { "text": "", "line": 82 },
                        {
                            "text": "============================================================",
                            "line": 83,
                        },
                        {
                            "text": "---------------------- FINAL LAW ---------------------------",
                            "line": 84,
                        },
                        {
                            "text": "============================================================",
                            "line": 85,
                        },
                        { "text": "", "line": 86 },
                        { "text": "Reality obeys the written decree.", "line": 87 },
                        { "text": "", "line": 88 },
                        { "text": "Ambiguity invites interpretation.", "line": 89 },
                        { "text": "", "line": 90 },
                        { "text": "Precision invites perfection.", "line": 91 },
                        { "text": "", "line": 92 },
                        {
                            "text": "============================================================",
                            "line": 93,
                        },
                        { "text": "INSCRIBE YOUR DECREES BELOW", "line": 94 },
                        {
                            "text": "============================================================",
                            "line": 95,
                        },
                    ],
                    icon: images.text,
                },
                {
                    id: 2,
                    grid: { x: 0, y: 0 },
                    name: "Documents",
                    originalName: "Documents",
                    fav: true,
                    is: "folder",
                    icon: images.folder,
                    content: [25, 26, 27, 28],
                },

                {
                    id: 3,
                    grid: { x: 0, y: 0 },
                    name: "Downloads",
                    originalName: "Downloads",
                    fav: true,
                    is: "folder",
                    icon: images.folder,
                    content: [30, 32],
                },

                {
                    id: 4,
                    grid: { x: 0, y: 0 },
                    name: "Music",
                    originalName: "Music",
                    fav: true,
                    is: "folder",
                    icon: images.folder,
                    content: [],
                },

                {
                    id: 5,
                    grid: { x: 0, y: 0 },
                    name: "Pictures",
                    originalName: "Pictures",
                    fav: true,
                    is: "folder",
                    content: [],
                    icon: images.folder,
                },

                {
                    id: 6,
                    grid: { x: 0, y: 0 },
                    name: "Videos",
                    originalName: "Videos",
                    fav: true,
                    is: "folder",
                    content: [],
                    icon: images.folder,
                },

                {
                    id: 7,
                    grid: { x: 0, y: 1 },
                    name: "Orca",
                    is: "orcaBrowser",
                    icon: images.orcaBrowser,
                },

                {
                    id: 8,
                    grid: { x: 13, y: 6 },
                    name: "Recycle Bin",
                    is: "folder",
                    recycleBin: true,
                    content: [31],
                    icon: images.recycleBin,
                    _icon: "recycleBin",
                },
                {
                    id: 9,
                    grid: { x: 0, y: 2 },
                    name: "me and zoe",
                    is: "image",
                    content: images.zoe,
                    icon: images.image,
                    analytics: [[15.2, 37.4, 47.5, 84.7, this.internalAnalyticRefs.zoe]],
                },

                {
                    id: -700,
                    grid: { x: 5, y: 1 },
                    name: "internet crash",
                    is: "image",
                    content: images.crash,
                    icon: images.image,
                    analytics: [
                        [27.3, 33.7, 50.7, 47.7, this.internalAnalyticRefs.greenTransformer],
                        [40.7, 16.8, 62.1, 48.5, this.internalAnalyticRefs.crashCar],
                    ],
                },

                {
                    id: 12,
                    grid: { x: 1, y: 0 },
                    name: "images",
                    is: "folder",
                    content: [15, 16, 17, 18, 19],
                    icon: images.folder,
                },

                {
                    id: 13,
                    grid: { x: 1, y: 1 },
                    name: "fav music",
                    is: "folder",
                    content: [14, 33],
                    icon: images.folder,
                },

                {
                    id: 14,
                    grid: { x: 0, y: 0 },
                    name: "spellbound",
                    is: "audio",
                    albumImage: images.defaultAlbumImage,
                    content: audios.spellbound,
                    icon: images.media,
                },

                {
                    id: 15,
                    grid: { x: 0, y: 0 },
                    name: "IMG_4451",
                    is: "image",
                    content: images.travel,
                    icon: images.image,
                    analytics: [[37.8, 37.1, 50.3, 62.2, Random.darkWord()]],
                },
                {
                    id: 16,
                    grid: { x: 0, y: 0 },
                    name: "IMG_4954",
                    is: "image",
                    content: images.bird1,
                    icon: images.image,
                },
                {
                    id: 17,
                    grid: { x: 0, y: 0 },
                    name: "IMG_4991",
                    is: "image",
                    content: images.park,
                    icon: images.image,
                },
                {
                    id: 18,
                    grid: { x: 0, y: 0 },
                    name: "IMG_5574",
                    is: "image",
                    content: images.bird2,
                    icon: images.image,
                },

                {
                    id: 19,
                    grid: { x: 0, y: 0 },
                    name: "IMG_5917",
                    is: "image",
                    content: images.fire,
                    icon: images.image,
                    analytics: [
                        [73.5, 12.5, 6.9, 26.3, Random.darkWord()],
                        [75, 20.8, 5.4, 15.3, Random.darkWord()],
                        [76.2, 28.8, 5.7, 17.2, Random.darkWord()],
                        [80, 40.6, 43.2, 19.8, Random.darkWord()],
                    ],
                },

                {
                    id: 20,
                    grid: { x: 1, y: 2 },
                    name: "to zoe",
                    is: "text",
                    content:
                        "Zoe.\n\nIf you are reading this, I am already gone. Do not waste your time looking for me. You will not find me, and trying will only put you in danger.\n\nLeave the machine alone. Shut it down and walk away. You always let your curiosity blind you to reality, but this isn't a game or a puzzle for you to solve. It is a parasite. The longer you stay near it, the more it will tear your life apart, just like it did to mine.\n\nDo not try to remember me. Forget the years we spent growing up together. I am not coming back.\n\nSave yourself. Turn around and never look back.\n\nFrom, Ash",
                    icon: images.text,
                },
                {
                    id: 25,
                    grid: { x: 0, y: 0 },
                    name: "essay_draft_final_v2_FIXED",
                    is: "text",
                    content:
                        "Title: Risks of Isolated Local Computing Environments\nAuthor: Ash\nCourse: CS 201 - Advanced Systems Architecture\nProfessor: Dr. Miller\n\nAbstract:\nThis paper looks at what happens when an isolated (air-gapped) machine runs out of memory or gets stuck in a runaway loop and nothing outside it can monitor or reset it.\n\n1. Introduction\nLocal computing just means everything runs on one machine's own CPU, RAM and storage. For a long time that was the only way computers worked. Now most things lean on the cloud and the local machine is basically a thin client. The cloud gives you redundancy and scaling, but you lose control and privacy, which is why air-gapped systems are still used in banking, defense and industrial control.\n\nThe catch is that an isolated system has nothing to check itself against. The local OS is the only authority on what's true, so if something inside it gets corrupted there's no outside reference to notice.\n\n2. Memory Leaks, Resource Exhaustion and Kernel Panics\nWhen a program runs, the OS gives it blocks of memory from the heap, and the program is supposed to hand them back when it's finished. If it doesn't, that's a memory leak, and the free RAM shrinks a little more on every cycle.\n\nOn a networked machine a monitoring tool can flag the leak and an admin can restart the service. On an isolated one nobody is watching. Once RAM is full the kernel starts leaning on swap space on disk and the system spends more time shuffling data around than running instructions (thrashing). Eventually it hits an error it can't recover from and panics, shutting itself down to protect the hardware.\n\n(REMINDER FOR FRIDAY: rewrite this section with the code snippets from Lab 3. Ask Zoe if they still have the benchmark data from our group trial, my terminal crashed and I lost the raw numbers. Do NOT submit without checking!!)\n\n3. Conclusion\nIsolation protects a system from outside attacks, but it also takes away every safety net: no telemetry, no backups, nobody who can pull the plug remotely. If the internal state goes bad and starts looping, nothing outside can reset it. The only fix is a physical power cycle, and by then the damage might already be done.\n\nReferences:\n1. Tanenbaum, A. S., & Bos, H. (2015). Modern Operating Systems (4th ed.). Pearson.\n2. Silberschatz, A., Galvin, P. B., & Gagne, G. (2018). Operating System Concepts (10th ed.). Wiley.\n3. CS 201 Lab 3 handout (Spring 2026).",
                    icon: images.text,
                },
                {
                    id: 26,
                    grid: { x: 0, y: 0 },
                    name: "group_presentation_outline",
                    is: "text",
                    content:
                        "=======================================================\nGROUP COMPILING FILE - DO NOT MESS UP THE FORMATTING\nCS 201 - Advanced Systems Architecture\nGroup: Ash, Sarah, Zoe\nTopic: Local vs. cloud kernels\n=======================================================\n\n[SLIDE 1: INTRO] - Ash\n- intro group members\n- thesis: isolated local kernels are more reliable for automated environments than cloud systems that depend on a network\n- talking points: network latency, reliance on physical connections, cloud outages\n\n[SLIDE 2: LOCAL RESOURCE ALLOCATION] - Ash\n- how heap + RAM work on a standalone machine\n- manual memory management\n- diagram: CPU queue running instructions directly, no remote API / auth layer\n\n[SLIDE 3: STABILITY + RUNAWAY LOOPS] - Sarah\n- what happens when local code has no outside safety limits\n- thrashing, stack overflow\n- how an unhandled loop can thermal-throttle or lock up the hardware\n\n[SLIDE 4: BENCHMARKS] - Zoe\n- results from our joint lab sessions\n- graph: local execution speed vs. cloud DB response time\n- conclusion: raw speed\n\n[SLIDE 5: VERDICT + Q&A] - All\n- standalone systems are more volatile and harder to protect from internal failure, but can't be hijacked remotely\n- open it up for Dr. Miller's questions\n\nTODO: Sarah still needs to send her slide text. Zoe pls send graph by Thursday!!",
                    icon: images.text,
                },
                {
                    id: 27,
                    grid: { x: 0, y: 0 },
                    name: "midterm_study_cheat_sheet",
                    is: "text",
                    content:
                        "CS 201 MIDTERM REVIEW (ch. 1-5)\n\nDEFINITIONS\n1. Kernel - core of the OS. Full control over memory, CPU and all hardware.\n2. Volatile memory (RAM) - needs constant power to hold data. Lose power = gone.\n3. Segfault - program tries to read/write memory it doesn't own, OS kills it.\n\nMEMORY (C/C++)\n- malloc() / new = manual allocation. OS won't clean it up for you\n- every malloc needs a free(), every new needs a delete\n- forget to free = leak. RAM slowly fills up -> eventually kernel panic\n\nINTERRUPTS / COMMANDS\n- 0x00: divide by zero\n- 0x0D: general protection fault\n- kill -9 [PID]: force-kill a frozen process\n\n(know this one for the exam: thrashing = more time swapping pages than running code)",
                    icon: images.text,
                },
                {
                    id: 28,
                    grid: { x: 0, y: 0 },
                    name: "passwords",
                    is: "text",
                    content:
                        "ash_ash01@dv.com\nash_c0d3xpr1m3_12345\n\ntR8$Lq2!mV7#xP4@Nz1K\n\n225fd567ab9247e1b69c78321a3a9fee\ncd0c8088bf544337a5dde18f9fb56c3e\n2417588b395b4c24bc019a77dc5031b1\n",
                    icon: images.text,
                },
                {
                    id: 29,
                    grid: { x: 0, y: 0 },
                    name: "recording-01",
                    secure: true,
                    password: "tR8$Lq2!mV7#xP4@Nz1K",
                    is: "folder",
                    content: [],
                    icon: images.folder,
                },
                {
                    id: 30,
                    grid: { x: 0, y: 0 },
                    name: "FRMI-7825_case",
                    is: "text",
                    content:
                        "FEDERAL REGISTRY FOR MISSING INDIVIDUALS (FRMI)\nCASE FILE EXPORT\n\nCase ID: FRMI-7825\nStatus: RECEIVED\nDate Logged: 2026-07-03\n\nMissing Individual: Ash Parker\nReporter Email: ash_ash01@dv.com\n\nSystem Response:\nYour report has been received and entered into the FRMI intake system.\nIt is now pending preliminary review.\n\nReference URL:\nhttps://frmi.gov/case?c=7825\n\nNOTE:\nThis file is a local export for your records only.\nIt does not reflect any change in the status of the case.",
                    icon: images.text,
                },
                {
                    id: 31,
                    grid: { x: 0, y: 0 },
                    name: "draft",
                    is: "text",
                    content:
                        "hey dex. idk if you'll even see this. i keep opening our chat and not sending anything lol\n\ni know you've been busy, i'm not trying to bug you. i've just been thinking about you today and i miss talking to you. hope everything's ok. text me when you get a sec?",
                    icon: images.text,
                },
                {
                    id: 32,
                    grid: { x: 0, y: 0 },
                    name: "dex",
                    is: "image",
                    content: images.dex,
                    icon: images.image,
                    analytics: [[1.5, 22, 60.1, 98.5, this.internalAnalyticRefs.dex]],
                },
                {
                    id: 33,
                    grid: { x: 0, y: 0 },
                    name: "phantom from space",
                    is: "audio",
                    albumImage: images.defaultAlbumImage,
                    content: audios.phantomFromSpace,
                    icon: images.media,
                },
            ],
            taskbar: [
                {
                    id: 0,
                    content: [],
                    is: "folder",
                    orderIndex: 1,
                    icon: images.folder,
                    pinned: true,
                },
                {
                    id: 7,
                    content: [],
                    is: "orcaBrowser",
                    orderIndex: 2,
                    icon: images.orcaBrowser,
                    pinned: true,
                },
            ],
            internet: loadedData?.internet ?? false,
            systemVolume: loadedData?.systemVolume ?? 75,
        };

        registerAppWindowEvents(".application-window", ".application-window .top-container");

        this.lastTick = performance.now();
        this.lastSave = performance.now();

        this.interval = setInterval(() => {
            const now = performance.now();
            const diff = now - this.lastSave;
            this.tick();
            this.pendingEventsExecute();
            this.onNPCUpdate();

            this.lastTick = now;

            if (diff >= 60_000) {
                this.lastSave = now;
                this.saveGame();
            }
        }, 1000);
        this.tick();

        this.drag = {
            active: null,
            ghost: null,
            offsetX: 0,
            offsetY: 0,
            startX: 0,
            startY: 0,
        };

        this.taskbarDrag = {
            active: null,
            clickStartX: 0,
            clickStartY: 0,
            startX: 0,
            initialLeft: 0,
            itemWidth: 0,
            gap: 1,
            itemsData: [],
        };
        playSound(audioBuffers.computerHum, 0.1, 5, true);

        const powerBtn = this.taskbar.querySelector("#power-btn");
        const powerPopup = this.taskbar.querySelector("#power-popup");
        const shutDown = this.taskbar.querySelector("#shutdown");
        const restart = this.taskbar.querySelector("#restart");

        powerBtn.addEventListener("click", (e) => {
            if (e.target.closest("#power-popup")) return;
            powerPopup.classList.toggle("active");
        });

        shutDown.addEventListener("click", () => this.quit());
        restart.addEventListener("click", () => this.quit());

        const volumeBtn = this.taskbar.querySelector("#volume-btn");
        const volumePopup = this.taskbar.querySelector("#volume-popup");
        const volumeSlider = this.taskbar.querySelector("#volume-slider");

        volumeBtn.addEventListener("click", (e) => {
            if (e.target.closest("#volume-popup")) return;
            volumePopup.classList.toggle("active");
        });

        volumeSlider.addEventListener("input", (e) => this.updateSystemVolume(e.target.value));

        const ethernetBtn = this.taskbar.querySelector("#ethernet-btn");
        const ethernetPopup = this.taskbar.querySelector("#ethernet-popup");

        ethernetBtn.addEventListener("click", (e) => {
            if (e.target.closest("#ethernet-popup")) return;
            ethernetPopup.classList.toggle("active");
        });

        const dateBtn = this.taskbar.querySelector("#taskbar-date");
        const datePopup = this.taskbar.querySelector("#date-popup");
        const calMonthYear = this.taskbar.querySelector("#cal-month-year");
        const calDaysContainer = this.taskbar.querySelector("#cal-days-container");
        const prevBtn = this.taskbar.querySelector("#cal-prev-btn");
        const nextBtn = this.taskbar.querySelector("#cal-next-btn");

        let currentCalendarDate = this.gameTime;

        dateBtn.addEventListener("click", (e) => {
            if (e.target.closest("#date-popup")) return;
            datePopup.classList.toggle("active");
            currentCalendarDate = this.gameTime;
            buildCalendar(calMonthYear, calDaysContainer, currentCalendarDate);
        });

        prevBtn.addEventListener("click", (e) => {
            currentCalendarDate.setMonth(currentCalendarDate.getMonth() - 1);
            buildCalendar(calMonthYear, calDaysContainer, currentCalendarDate);
        });

        nextBtn.addEventListener("click", (e) => {
            currentCalendarDate.setMonth(currentCalendarDate.getMonth() + 1);
            buildCalendar(calMonthYear, calDaysContainer, currentCalendarDate);
        });

        this.container.addEventListener("keydown", (e) => this.handleControlsSound(e));

        this.container.addEventListener("mousedown", (e) => this.handleControlsSound(e));

        this.container.addEventListener("click", (e) => {
            const stats = this.container.querySelectorAll("#taskbar-stats-controls .active");
            const target = e.target.closest(".taskbar-stats-controls-btn");

            for (const i of [...stats]) {
                if (i.closest(".taskbar-stats-controls-btn") === target) continue;
                i.classList.remove("active");
            }

            const _powerPopup = this.container.querySelector(
                ".taskbar-start-controls-popup.active",
            );
            if (_powerPopup && !e.target.closest("#power-btn"))
                _powerPopup.classList.remove("active");

            const datePopup = this.container.querySelector(".win-date-popup.active");
            if (datePopup && !e.target.closest("#taskbar-date"))
                datePopup.classList.remove("active");
        });

        this.container.addEventListener("click", (e) => {
            const target = e.target.closest(".taskbar-app");

            if (target) return;
            this.taskbarPrograms.querySelector(".opened-apps")?.remove();
        });

        this.taskbarPrograms.addEventListener("click", async (e) => {
            const taskbarApp = e.target.closest(".taskbar-app");
            if (!taskbarApp) return;
            const appController = this.state.taskbar.find((e) => e.is === taskbarApp.dataset.is);

            if (appController.content.length === 0) {
                if (!Number.isInteger(appController.id)) return;
                await this.appExecute({ dataset: { id: appController.id } }, true);
            } else if (appController.content.length === 1) {
                const openedWindow = [
                    ...document.querySelectorAll(".application-window:not(.minimize)"),
                ];
                const _window = this.desktop.querySelector(
                    `[data-window-id="${appController.content[0]}"]`,
                );
                const maxZindex = Math.max(
                    ...openedWindow.filter((e) => e !== _window).map((e) => +e.style.zIndex),
                );

                if (!_window.classList.contains("minimize") && +_window.style.zIndex >= maxZindex) {
                    _window.classList.add("minimize");
                } else {
                    _window.classList.remove("minimize");
                }
                topThisWindow(_window);
                this.updateTaskbarPrograms();
            } else {
                const openedApps = taskbarApp.querySelector(".opened-apps");
                if (openedApps) {
                    const openedAppManager = e.target.closest(".opened-app-manager");
                    const close = e.target.closest(".opened-app-manager .close");

                    if (openedAppManager) {
                        const windowId = +openedAppManager.dataset.windowId;
                        const _window = this.desktop.querySelector(
                            `[data-window-id="${windowId}"]`,
                        );

                        if (close) {
                            this.closeWindow(_window);
                        } else {
                            const windowId = openedAppManager.dataset.windowId;
                            const _window = this.desktop.querySelector(
                                `[data-window-id="${windowId}"]`,
                            );
                            _window.classList.remove("minimize");
                            topThisWindow(_window);
                        }
                    }

                    return openedApps.remove();
                }

                for (const i of this.taskbarPrograms.querySelectorAll(".opened-apps")) i.remove();

                const newOpenedApps = create("div", { className: "opened-apps" });
                for (const windowId of appController.content) {
                    const _window = this.desktop.querySelector(`[data-window-id="${windowId}"]`);
                    const _title = _window.dataset.title;

                    const openedAppManager = create("div", { className: "opened-app-manager" }, [
                        create("span", { textContent: _title }),
                        create("button", { className: "close" }, [
                            createSVG(
                                {
                                    height: "24px",
                                    viewBox: "0 -960 960 960",
                                    width: "24px",
                                },

                                "m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z",
                            ),
                        ]),
                    ]);
                    openedAppManager.dataset.windowId = windowId;
                    newOpenedApps.append(openedAppManager);
                }
                taskbarApp.append(newOpenedApps);
            }
        });

        this.desktop.addEventListener("click", (e) => {
            const _window = e.target.closest(".application-window");
            if (!_window) return;
            const windowId = +_window.dataset.windowId;
            const control = e.target.closest(".control-btn");

            if (!control) return;

            if (control.classList.contains("minimize")) {
                _window.classList.add("minimize");
            } else if (control.classList.contains("fullscreen")) {
                _window.classList.toggle("fullscreen");
            } else if (control.classList.contains("close")) {
                this.closeWindow(_window);
            }

            if (!control.classList.contains("close")) {
                this.updateTaskbarPrograms();
            }
        });

        this.desktop.addEventListener("click", (e) => {
            const app = e.target.closest(".app") ?? e.target.closest(".inwindow-app");

            const apps1 = document.querySelectorAll(".app");
            const apps2 = document.querySelectorAll(".inwindow-app");
            for (const _app of [...apps1, ...apps2]) _app.classList.remove("active");

            if (!app) return;
            app.classList.add("active");
        });

        this.desktop.addEventListener("click", async (e) => {
            const pathExecute = e.target.closest(".tree-item") ?? e.target.closest(".path-btn");
            const _window = e.target.closest(".folder-window");
            if (pathExecute) {
                this.appExecute(pathExecute);
            } else {
                const nav = e.target.closest(".nav-btn");
                if (nav) {
                    const type = nav.classList.contains("back") ? "back" : "forward";
                    const arr = _window._navHistory[type];
                    if (arr.length > 0) {
                        nav.dataset.id = arr.pop();
                        this.appExecute(nav, false, type === "back" ? -1 : 1);
                    }
                }
            }
        });

        this.desktop.addEventListener("dblclick", async (e) => {
            const app = e.target.closest(".app") ?? e.target.closest(".inwindow-app");

            if (!app) return;

            await this.appExecute(app);
        });

        this.taskbarPrograms.addEventListener("mousedown", (e) => {
            const item = e.target.closest(".taskbar-app");
            if (!item) return;

            this.taskbarDrag.active = item;
            item.style.transition = "none";

            this.taskbarDrag.clickStartX = e.clientX;
            this.taskbarDrag.clickStartY = e.clientY;

            const rect = this.taskbarDrag.active.getBoundingClientRect();
            const parentRect = this.taskbarPrograms.getBoundingClientRect();

            this.taskbarDrag.startX = e.clientX;
            this.taskbarDrag.initialLeft =
                rect.left -
                parentRect.left -
                parseInt(window.getComputedStyle(this.taskbarPrograms).paddingLeft);

            this.taskbarDrag.itemWidth = rect.width;

            const styles = window.getComputedStyle(this.taskbarPrograms);
            this.taskbarDrag.gap = parseFloat(styles.columnGap || styles.gap || 0);

            this.taskbarDrag.totalShift = this.taskbarDrag.itemWidth + this.taskbarDrag.gap;

            const allItems = [...this.taskbarPrograms.querySelectorAll(".taskbar-app")];

            this.taskbarDrag.itemsData = allItems.map((el, index) => ({
                el,
                initialIndex: index,
                currentIndex: index,
            }));
        });

        this.taskbarPrograms.addEventListener("mousemove", (e) => {
            if (!this.taskbarDrag.active) return;

            const deltaX = e.clientX - this.taskbarDrag.startX;

            this.taskbarDrag.active.style.transform = `translateX(${deltaX}px)`;

            const totalShift = this.taskbarDrag.totalShift;

            const dragItemData = this.taskbarDrag.itemsData.find(
                (d) => d.el === this.taskbarDrag.active,
            );

            let targetIndex = dragItemData.initialIndex + Math.round(deltaX / totalShift);

            targetIndex = Math.max(0, Math.min(targetIndex, this.taskbarDrag.itemsData.length - 1));

            this.taskbarDrag.itemsData.forEach((item) => {
                if (item.el === this.taskbarDrag.active) return;

                let shift = 0;

                if (
                    item.initialIndex >= targetIndex &&
                    item.initialIndex < dragItemData.initialIndex
                ) {
                    shift = totalShift;
                } else if (
                    item.initialIndex <= targetIndex &&
                    item.initialIndex > dragItemData.initialIndex
                ) {
                    shift = -totalShift;
                }

                item.el.style.transform = `translateX(${shift}px)`;

                item.currentIndex = item.initialIndex + shift / totalShift;
            });
        });

        this.taskbarPrograms.addEventListener("mouseup", (e) => {
            if (!this.taskbarDrag.active) return;

            const moveDistanceX = Math.abs(e.clientX - this.taskbarDrag.clickStartX);
            const moveDistanceY = Math.abs(e.clientY - this.taskbarDrag.clickStartY);

            if (moveDistanceX < 3 && moveDistanceY < 3) {
                const clickedItem = this.taskbarDrag.active;

                clickedItem.style.transition = "";
                clickedItem.style.transform = "";
                this.taskbarDrag.active = null;

                return;
            }

            const deltaX = e.clientX - this.taskbarDrag.startX;
            const totalShift = this.taskbarDrag.totalShift;

            const dragItemData = this.taskbarDrag.itemsData.find(
                (d) => d.el === this.taskbarDrag.active,
            );

            let targetIndex = dragItemData.initialIndex + Math.round(deltaX / totalShift);

            targetIndex = Math.max(0, Math.min(targetIndex, this.taskbarDrag.itemsData.length - 1));

            const sortedData = [...this.taskbarDrag.itemsData].sort((a, b) => {
                const finalIdxA =
                    a.el === this.taskbarDrag.active
                        ? targetIndex
                        : a.initialIndex >= targetIndex &&
                            a.initialIndex < dragItemData.initialIndex
                          ? a.initialIndex + 0.5
                          : a.initialIndex <= targetIndex &&
                              a.initialIndex > dragItemData.initialIndex
                            ? a.initialIndex - 0.5
                            : a.initialIndex;

                const finalIdxB =
                    b.el === this.taskbarDrag.active
                        ? targetIndex
                        : b.initialIndex >= targetIndex &&
                            b.initialIndex < dragItemData.initialIndex
                          ? b.initialIndex + 0.5
                          : b.initialIndex <= targetIndex &&
                              b.initialIndex > dragItemData.initialIndex
                            ? b.initialIndex - 0.5
                            : b.initialIndex;

                return finalIdxA - finalIdxB;
            });

            sortedData.forEach((item) => {
                this.taskbarPrograms.appendChild(item.el);
            });

            this.taskbarDrag.itemsData.forEach((item) => {
                item.el.style.transition = "none";
                item.el.style.transform = "";

                item.el.offsetHeight;

                item.el.style.transition = "";
            });

            const finalItems = this.taskbarPrograms.querySelectorAll(".taskbar-app");

            finalItems.forEach((item, index) => {
                item.setAttribute("data-order-index", index + 1);
            });

            this.taskbarDrag.active = null;
        });

        this.desktop.addEventListener("mousedown", (e) => {
            const app = e.target.closest(".app") ?? e.target.closest(".inwindow-app");

            if (!app) return;

            const rect = app.getBoundingClientRect();

            this.drag.active = app;

            this.drag.offsetX = e.clientX - rect.left;
            this.drag.offsetY = e.clientY - rect.top;

            this.drag.startX = +app.dataset.gridX;
            this.drag.startY = +app.dataset.gridY;

            this.desktop.classList.add("dragging");
        });

        this.desktop.addEventListener("mousemove", (e) => {
            const app = this.drag.active;

            if (!app) return;

            if (!this.drag.ghost) {
                this.drag.ghost = app.cloneNode(true);
                this.drag.ghost.classList.add("ghost");
                this.desktop.append(this.drag.ghost);
            }
            const ghost = this.drag.ghost;

            const rect = this.desktop.getBoundingClientRect();

            const x = ((e.clientX - rect.left - this.drag.offsetX) / rect.width) * 100;

            const y = ((e.clientY - rect.top - this.drag.offsetY) / rect.height) * 100;

            ghost.style.left = `${x}%`;
            ghost.style.top = `${y}%`;
        });

        this.desktop.addEventListener("mouseup", () => {
            const app = this.drag.active;
            const ghost = this.drag.ghost;

            if (!ghost) {
                this.drag.active = null;
                this.drag.ghost = null;
                return;
            }
            if (!app) return;

            const occupied = this.getOccupiedSet([app, ghost]);

            let gx = Math.round(parseFloat(ghost.style.left) / this.gridWidth);

            let gy = Math.round(parseFloat(ghost.style.top) / this.gridHeight);

            gx = Math.max(0, Math.min(this.cols - 1, gx));
            gy = Math.max(0, Math.min(this.rows - 1, gy));

            const key = `${gx},${gy}`;

            if (occupied.has(key)) {
                const result = this.findNearestEmpty(gx, gy, occupied);

                gx = result.x;
                gy = result.y;
            }

            const originalData = {
                style: app.style.cssText,
                dataset: { ...app.dataset },
            };
            app.style.left = `${gx * this.gridWidth}%`;
            app.style.top = `${gy * this.gridHeight}%`;

            app.dataset.gridX = gx;
            app.dataset.gridY = gy;

            const parentApp = this.state.fileSystem.find(
                (e) => this.isDir(e.is) && e.content.includes(+ghost.dataset.id),
            );

            const collidingWindows = [
                ...document.querySelectorAll(".application-window:not(.minimize)"),
            ].filter((e) => isColliding(ghost, e));
            if (collidingWindows.length) {
                const topColliding = collidingWindows.reduce((a, c) =>
                    +a.style.zIndex > +c.style.zIndex ? a : c,
                );
                if (
                    topColliding &&
                    this.isDir(topColliding.dataset.is) &&
                    parentApp.id !== +topColliding.dataset.id &&
                    isColliding(ghost, topColliding.querySelector(".application-content"))
                ) {
                    this.moveFileToFolder(app, +topColliding.dataset.id);
                } else {
                    app.style = originalData.style;
                    Object.assign(app.dataset, originalData.dataset);
                }
            } else if (occupied.has(key)) {
                const targetAppId = +[...this.desktop.querySelectorAll(".app:not(.ghost)")].find(
                    (e) => e !== app && this.getGridKey(e) === key,
                ).dataset.id;
                if (parentApp.id !== targetAppId) {
                    this.moveFileToFolder(app, targetAppId);
                }
            } else {
                if (parentApp.id !== 1) {
                    this.moveFileToFolder(app, 1, { style: app.style.cssText, gx, gy });
                } else {
                    const currentApp = this.state.fileSystem.find((e) => e.id === +app.dataset.id);
                    currentApp.grid = { x: gx, y: gy };
                }
            }

            this.drag.active = null;
            this.drag.ghost = null;

            ghost.remove();

            this.desktop.classList.remove("dragging");
        });
    }

    handleControlsSound(e) {
        if (e.type !== "mousedown" && e.type !== "keydown") return;
        if (e.type === "keydown" && e.repeat) return;
        if (this.container.style.display === "none" || this.consoleLog.style.display !== "none")
            return;
        playSound(e.type === "mousedown" ? audioBuffers.mouseClick : audioBuffers.keyPress, 0.5);
    }

    updateSystemVolume(value) {
        gainNode.gain.value = value / 100;
        this.state.systemVolume = value;
        const volumeBtn = this.taskbar.querySelector("#volume-btn");
        const volumeSlider = this.taskbar.querySelector("#volume-slider");

        let volumeLevel = "";
        if (value <= 0) volumeLevel = "mute";
        else {
            volumeLevel = "unmute";
        }
        volumeBtn.dataset.volumeLevel = volumeLevel;

        this.taskbar.querySelector("#volume-percent").textContent = `${value}%`;
        volumeSlider.style.backgroundSize = `${value}% 100%`;
        volumeSlider.value = value;
    }

    pendingEventsExecute() {
        const now = this.gameTime.getTime();
        for (const i of this.pendingEvents) {
            const diff = now - i.creation;
            if (i.task === "ALTER_CRASH_IMAGE" && diff >= i.delay) {
                const image = this.state.fileSystem.find((e) => e.id === -700);
                image.content = images.alteredCrash;
                image.analytics = [
                    [27.3, 33.7, 50.7, 47.7, this.internalAnalyticRefs.greenTransformer],
                ];

                this.setInternet(true);
                this.updateProgresses({ name: "ENABLE_INTERNET" });
            }
            if (i.task === "MOVE_FILE" && diff >= i.delay) {
                const app = createAppInWindow(
                    this.state.fileSystem.find((e) => e.id === i.args[0]),
                );
                this.moveFileToFolder(app, i.args[1]);
            } else if (i.task === "ALTER_KITHCHAT" && diff >= i.delay) {
                const [id, isOnline] = i.args;
                this.changeNPCStatus(id, isOnline);
                if (id === -1 && isOnline) this.updateProgresses({ name: "MADE_PERSON_ONLINE" });
            }
        }
        this.pendingEvents = this.pendingEvents.filter((e) => now - e.creation < e.delay);
    }

    decreeWrite(content, text, idx) {
        const existingLine = content.find((item) => item.line === idx);
        if (!existingLine) {
            let matched = false;
            const unmakeMath = text.match(/^UNMAKE\s+([A-Za-z0-9]+)$/);
            const decreeMath = text.match(/^DECREE\s+([A-Za-z0-9]+)\s+AS\s+([A-Za-z0-9]+)$/);
            if (unmakeMath) {
                const [, sacredName] = unmakeMath;
                const [ref] =
                    Object.entries(this.internalAnalyticRefs).find((e) => e[1] === sacredName) ??
                    [];
                if (!ref) return;

                if (ref === "crashCar") {
                    this.pendingEvents.push({
                        task: "ALTER_CRASH_IMAGE",
                        delay: Random.int(1000, 3000),
                        creation: this.gameTime.getTime(),
                    });
                    matched = true;
                }
            } else if (decreeMath) {
                const [, sacredName, form] = decreeMath;
                const [ref] =
                    Object.entries(this.externalAnalyticRefs["kithchat.com"]).find(
                        (e) => e[1][1] === sacredName,
                    ) ?? [];
                if (!ref) return;

                if (
                    Number.isInteger(+ref) &&
                    ((+ref === -1 && !this.progresses.madePersonOnline) || Random.chance(0.3))
                ) {
                    let onlineForms = ["1", "green", "online"];
                    let offlineForms = ["0", "grey", "offline"];
                    const _form = form.toLowerCase();
                    if (onlineForms.includes(_form) || offlineForms.includes(_form)) {
                        const isOnline = onlineForms.includes(_form);
                        if (+ref === -1 && !isOnline) return;
                        this.pendingEvents.push({
                            task: "ALTER_KITHCHAT",
                            delay: Random.int(1000, 3000),
                            creation: this.gameTime.getTime(),
                            args: [+ref, isOnline],
                        });
                        matched = true;
                    }
                }
            }
            if (matched) {
                content.push({
                    text: text,
                    line: idx,
                });
            }
        }
    }

    sacredViewModeSet(type) {
        this.sacredViewCount += type ? 1 : -1;

        if (
            (this.sacredViewCount > 0 && this.container.classList.contains("analytic-mode")) ||
            (this.sacredViewCount == 0 && !this.container.classList.contains("analytic-mode"))
        )
            return;

        if (!type) this.sacredViewCount = 0;

        this.container.classList[type ? "add" : "remove"]("analytic-mode");

        const iframes = document.querySelectorAll("iframe");

        iframes.forEach((iframe) => {
            if (iframe.contentWindow) {
                iframe.contentWindow.postMessage({ type: "sacredViewMode", mode: type }, "*");
            }
        });
    }

    setInternet(type) {
        const ethernetBtn = this.taskbar.querySelector("#ethernet-btn");
        this.state.internet = type;
        ethernetBtn.dataset.ethernetOn = type;
        ethernetBtn.querySelector("#internet-status").textContent = type
            ? "Connected"
            : "Not Connected";
    }

    async updateProgresses(data) {
        if (!this.progresses.foundScripture) {
            if (data.name === "FILE_CLOSE") this.progresses.scriptureStage++;
            if (data.name === "FILE_CLOSE" && this.progresses.scriptureStage === 2) {
                const app = createAppInWindow(this.state.fileSystem.find((e) => e.id === -1000));
                this.moveFileToFolder(app, data.event);

                const sound = playSound(audioBuffers.glitch);
                const duration = 1500;
                const delay = duration + (performance.now() - this.lastTick);
                this.pendingEvents.push({
                    task: "MOVE_FILE",
                    args: [-1000, -999],
                    delay,
                    creation: this.gameTime.getTime(),
                });

                const targetFiles = document.querySelectorAll(
                    `[data-id="${data.event}"] .inwindow-app`,
                );
                for (const targetFile of targetFiles) {
                    targetFile.querySelector(".app-icon").src = images.text;
                    targetFile.querySelector(".app-name").textContent = "scripture"
                        .split("")
                        .map((char) => char + "#%@.*$"[Math.floor(Math.random() * 6)])
                        .join("");
                }

                await this.startDiscoFreeze(duration);
                sound.stop();
                this.pendingEventsExecute();
            } else if (data.name === "FILE_OPEN" && this.progresses.scriptureStage === 2) {
                this.progresses.foundScripture = 1;
                const app = createApp(this.state.fileSystem.find((e) => e.id === -1000));
                this.moveFileToFolder(app, 1);

                const sound = playSound(audioBuffers.glitch);
                await this.startDiscoFreeze();
                sound.stop();
            } else if (!this.progresses.enabledInternet) {
                if (data.name === "ENABLE_INTERNET") this.progresses.enabledInternet = true;
            } else if (!this.progresses.alterKithChat) {
                if (data.name === "MADE_PERSON_ONLINE") this.progresses.madePersonOnline = true;
            }
        }
    }

    tick() {
        this.gameTime.setSeconds(this.gameTime.getSeconds() + 1);
        this.updateTaskbarDateTime();
        window.dispatchEvent(
            new CustomEvent("gameTick", {
                detail: { gameTime: this.gameTime },
            }),
        );
        for (const iframe of document.querySelectorAll("iframe")) {
            iframe.contentWindow.postMessage(
                {
                    type: "gameTick",
                    gameTime: this.gameTime,
                },
                "*",
            );
        }
    }

    updateTaskbarDateTime() {
        const now = this.gameTime;

        let hours = now.getHours();

        const minutes = now.getMinutes().toString().padStart(2, "0");

        const ampm = hours >= 12 ? "PM" : "AM";

        hours = hours % 12;
        hours = hours ? hours : 12;

        const formattedHours = hours.toString().padStart(2, "0");

        this.taskbar.querySelector("#tb-time").textContent = `${formattedHours}:${minutes} ${ampm}`;

        const day = now.getDate().toString().padStart(2, "0");

        const month = (now.getMonth() + 1).toString().padStart(2, "0");

        const year = now.getFullYear();

        this.taskbar.querySelector("#tb-date").textContent = `${day}/${month}/${year}`;
    }

    broadcastNPCData(data) {
        const iframes = document.querySelectorAll("iframe");
        iframes.forEach((iframe) => {
            if (iframe.contentWindow) {
                iframe.contentWindow.postMessage(data, "*");
            }
        });
    }

    changeNPCStatus(id, isOnline, now = this.gameTime.getTime()) {
        const npc = this.dynamicDB["kithchat.com"].find((e) => e.id === id);
        if (!npc) return;
        npc.isOnline = isOnline;
        npc.lastOnline = now;
        this.broadcastNPCData({ type: "status_change", id, value: isOnline });
    }

    async onNPCUpdate() {
        const now = this.gameTime.getTime();
        for (const npc of this.dynamicDB["kithchat.com"]) {
            if (!npc.controlled) {
                if (npc.isOnline) {
                    if (now - npc.lastOnline > 60_000 * 3) {
                        const goOffline = Random.chance(0.5);
                        if (goOffline) this.changeNPCStatus(npc.id, false, now);
                    }
                } else {
                    if (now - npc.lastOnline > 60_000 * 3) {
                        const goOnline = Random.chance(0.5);
                        if (goOnline) this.changeNPCStatus(npc.id, true, now);
                    }
                }
            }
            if (!npc.isOnline) continue;
            if (npc.friendRequestStatus === "sent") {
                if (!npc.friendRequestLastCheck) {
                    npc.friendRequestLastCheck = now;
                    npc.friendRequestCheckDelay = Random.int(5000, 10_000);
                }

                if (now - npc.friendRequestLastCheck > npc.friendRequestCheckDelay) {
                    npc.isFriend = npc.storyRelated ? true : Random.chance(0.3);
                    npc.friendRequestStatus = npc.isFriend ? "accepted" : "rejected";
                    this.broadcastNPCData({
                        type: npc.isFriend ? "friend_accept" : "friend_reject",
                        id: npc.id,
                    });
                }
            }

            if (npc.isFriend && npc.history.length) {
                const lastMessage = npc.history.at(-1);
                if (lastMessage.type === "outgoing") {
                    if (!npc.ignores) {
                        const dialogue = npc.storyRelated
                            ? storyRelatedNPCDialogue
                            : defaultNPCDialogue;
                        const { npc_responses } = dialogue[lastMessage.next_node];
                        const text =
                            npc_responses[Math.floor(Math.random() * npc_responses.length)];

                        const delay = Random.int(1000, 3000);
                        const typingDelay = text.length * 0.1 * 1000;
                        npc.history.push({
                            state: 0,
                            delayTarget: now + delay,
                            typingDelayTarget: now + delay + typingDelay,
                            type: "incoming",
                            text,
                            time: now + delay + typingDelay,
                            current_node: lastMessage.next_node,
                        });
                    }
                }
                if (lastMessage.state === 0) {
                    if (now > lastMessage.delayTarget && now <= lastMessage.typingDelayTarget) {
                        lastMessage.state = 1;
                        this.broadcastNPCData({
                            type: "state_change",
                            id: npc.id,
                            value: { state: lastMessage.state, value: null },
                        });
                    }
                } else if (lastMessage.state === 1 && now > lastMessage.typingDelayTarget) {
                    lastMessage.state = 2;
                    this.broadcastNPCData({
                        type: "state_change",
                        id: npc.id,
                        value: {
                            state: lastMessage.state,
                            text: lastMessage.text,
                            time: lastMessage.time,
                        },
                    });
                    if (npc.storyRelated && +lastMessage.current_node === 1000) {
                        if (!this.running) return;
                        await sleep(7000);
                        this.running = false;
                        await this.saveGame();
                        clearInterval(this.interval);
                        await this.quitDesktop(true);
                        document.getElementById("cinematicCreditsOverlay").style.display = "flex";
                    }
                }
            }
        }
    }

    createNPC(obj) {
        const { id } = obj;
        const isOnline = Random.chance(0.7);

        return Object.assign(
            {
                id,
                name: "",
                avatarPalette: Random.int(0, 1),
                avatar: "",
                ignores: Random.chance(0.3, id + 3412),
                lastOnline: this.gameStartTime.getTime(),
                isOnline: isOnline,
                isFriend: false,
                friendRequestStatus: "none",
                controlled: false,
                storyRelated: false,
                history: [],
            },
            obj,
        );
    }

    async quit() {
        if (!this.running) return;
        this.running = false;
        await this.saveGame();
        this.consoleLog.classList.add("off");
        this.consoleLog.style.display = "flex";
        await sleep(1000);
        clearInterval(this.interval);
        await this.quitDesktop();
    }

    unlockShowcase() {
        const files = this.state.fileSystem;
        const findFile = (id) => files.find((file) => file.id === id);

        findFile(-999).content = [];
        findFile(1).content.push(-1000);

        const crashImage = findFile(-700);
        crashImage.content = images.alteredCrash;
        crashImage.analytics = [
            [27.3, 33.7, 50.7, 47.7, this.internalAnalyticRefs.greenTransformer],
        ];

        Object.assign(this.progresses, {
            scriptureStage: 2,
            foundScripture: 1,
            enabledInternet: true,
        });
        this.setInternet(true);
    }

    async start(showcase) {
        this.setInternet(this.state.internet);
        this.updateSystemVolume(this.state.systemVolume);

        if (!this.loaded) {
            if (showcase) this.unlockShowcase();

            for (const i of this.browserHistory) {
                const date = new Date(this.gameStartTime);
                date.setDate(date.getDate() - i.ago);

                date.setHours(
                    Random.int(0, 23),
                    Random.int(0, 59),
                    Random.int(0, 59),
                    Random.int(0, 999),
                );

                if (i.ago) i.created = date.getTime();
            }
            this.dynamicDB["frmi.gov"] = [];
            this.externalAnalyticRefs["frmi.gov"] = {};
            for (const i of DB["frmi.gov"]) {
                const DDB = this.dynamicDB["frmi.gov"];
                const date = new Date(this.gameStartTime);
                date.setDate(date.getDate() - i.ago);
                const dateOpened = date.toISOString().split("T")[0];
                this.externalAnalyticRefs["frmi.gov"][i.caseId] = Random.darkWord();
                DDB.push({ caseId: i.caseId, dateOpened });
            }

            this.dynamicDB["kithchat.com"] = [];
            this.externalAnalyticRefs["kithchat.com"] = {};

            const dexAccounts = [
                { real: false, avatar: "9072", name: "Dex Allen" },
                { real: false, avatar: "", name: "Dex Wilson" },
                { real: true, avatar: "7004", name: "Dex Harris" },
                { real: false, avatar: "", name: "Dex King" },
            ];
            const images0 = ["5293"];
            const images1 = ["3081", "3701", "4101"];

            const NPCS_COUNT = 100;
            for (let i = 0; i < NPCS_COUNT; i++) {
                const gend = Random.chance(0.5, i);

                const firstNames = gend ? maleNames : femaleNames;
                const images = gend ? images0 : images1;

                const name = Random.name(firstNames, lastNames, i + 9856);
                const avatar = images.length && Random.chance(0.5, i + 7582) ? images.pop() : "";

                const npc = this.createNPC({ id: i, name, avatar });
                if (
                    Object.keys(this.externalAnalyticRefs["kithchat.com"]).length < 25 &&
                    Random.chance(0.5)
                ) {
                    this.externalAnalyticRefs["kithchat.com"][npc.id] = [
                        npc.avatar ? Random.darkWord() : null,
                        Random.darkWord(),
                    ];
                }
                this.dynamicDB["kithchat.com"].push(npc);
            }

            for (let i = 0; i < dexAccounts.length; i++) {
                const { name, real, avatar } = dexAccounts[i];
                let npc = real
                    ? this.createNPC({
                          id: -1,
                          name,
                          avatar,
                          ignores: !!0,
                          isOnline: !!0,
                          controlled: !!1,
                          storyRelated: !!1,
                      })
                    : this.createNPC({ id: NPCS_COUNT + 1 - i, name, avatar });

                this.externalAnalyticRefs["kithchat.com"][npc.id] = [
                    Random.darkWord(),
                    Random.darkWord(),
                ];
                this.dynamicDB["kithchat.com"].push(npc);
            }
        }

        const _desktop = this.state.fileSystem.find((e) => e.id === 1);

        this.desktop.append(createAnalytics(..._desktop.analytics));

        for (const _id of _desktop.content) {
            const obj = this.state.fileSystem.find((e) => e.id === _id);

            const app = createApp(obj);

            app.style.left = `${obj.grid.x * this.gridWidth}%`;

            app.style.top = `${obj.grid.y * this.gridHeight}%`;

            app.dataset.gridX = obj.grid.x;
            app.dataset.gridY = obj.grid.y;

            this.desktop.append(app);
        }
        for (const obj of this.state.taskbar) {
            this.taskbarPrograms.append(createTaskbarApp(obj));
        }

        this.container.style.display = "flex";

        await sleep(1000);
        this.consoleLog.classList.remove("off");
        await sleep(7000);
        this.consoleLog.style.display = "none";
    }

    getOccupiedSet(excludeEl = null) {
        const set = new Set();

        for (const el of this.desktop.querySelectorAll(".app")) {
            if (excludeEl.includes(el)) continue;

            set.add(`${+el.dataset.gridX},${+el.dataset.gridY}`);
        }

        return set;
    }

    findNearestEmpty(startX, startY, occupied) {
        const visited = new Set();

        const queue = [[startX, startY]];

        const dirs = [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
        ];

        while (queue.length) {
            const [x, y] = queue.shift();

            const key = `${x},${y}`;

            if (visited.has(key)) continue;

            visited.add(key);

            const inBounds = x >= 0 && y >= 0 && x < this.cols && y < this.rows;

            if (inBounds && !occupied.has(key)) {
                return { x, y };
            }

            for (const [dx, dy] of dirs) {
                queue.push([x + dx, y + dy]);
            }
        }

        return {
            x: startX,
            y: startY,
        };
    }
}

const registerAppWindowEvents = (winSelector, topBarSelector) => {
    const gameScreen = document.getElementById("gameScreen");

    let activeWin = null;

    const drag = {
        mode: null,
        startX: 0,
        startY: 0,
        offsetX: 0,
        offsetY: 0,
        direction: "",
        startLeft: 0,
        startTop: 0,
        startWidth: 0,
        startHeight: 0,
    };

    const edge = 8;

    const cursors = {
        n: "ns-resize",
        s: "ns-resize",
        e: "ew-resize",
        w: "ew-resize",
        ne: "nesw-resize",
        sw: "nesw-resize",
        nw: "nwse-resize",
        se: "nwse-resize",
    };

    function getDirection(win, e) {
        const r = win.getBoundingClientRect();
        const left = e.clientX < r.left + edge;
        const right = e.clientX > r.right - edge;
        const top = e.clientY < r.top + edge;
        const bottom = e.clientY > r.bottom - edge;

        let d = "";
        if (top) d += "n";
        if (bottom) d += "s";
        if (left) d += "w";
        if (right) d += "e";

        return d;
    }

    function disableIframes() {
        document.querySelectorAll("iframe").forEach((frame) => {
            frame.dataset.prevPointerEvents = frame.style.pointerEvents;
            frame.style.pointerEvents = "none";
        });
    }

    function enableIframes() {
        document.querySelectorAll("iframe").forEach((frame) => {
            frame.style.pointerEvents = frame.dataset.prevPointerEvents || "";
        });
    }

    function createDragShield(cursor = "default") {
        const shield = document.createElement("div");
        shield.id = "drag-shield";
        shield.style.position = "fixed";
        shield.style.inset = "0";
        shield.style.zIndex = "999999";
        shield.style.background = "transparent";
        shield.style.cursor = cursor;
        document.body.appendChild(shield);
    }

    function removeDragShield() {
        document.getElementById("drag-shield")?.remove();
    }

    gameScreen.addEventListener("mousedown", (e) => {
        const _window = e.target.closest(winSelector);
        if (!_window) return;
        topThisWindow(_window);
    });

    gameScreen.addEventListener("mousemove", (e) => {
        if (activeWin) return;

        const win = e.target.closest(winSelector);
        if (!win) {
            gameScreen.style.cursor = "";
            return;
        }

        const dir = getDirection(win, e);
        gameScreen.style.cursor = cursors[dir] || "";
    });

    gameScreen.addEventListener("mousedown", (e) => {
        const win = e.target.closest(winSelector);
        if (!win) return;

        const topBar = e.target.closest(topBarSelector);
        const controls = e.target.closest(
            ".nav-btn, .path, .controls, .tab, .tab-close, .add-tab-btn",
        );
        if (controls) return;

        const container = win.parentElement;
        const r = win.getBoundingClientRect();
        const pr = container.getBoundingClientRect();

        drag.startX = e.clientX;
        drag.startY = e.clientY;
        drag.offsetX = e.clientX - r.left;
        drag.offsetY = e.clientY - r.top;
        drag.startLeft = ((r.left - pr.left) / pr.width) * 100;
        drag.startTop = ((r.top - pr.top) / pr.height) * 100;
        drag.startWidth = (r.width / pr.width) * 100;
        drag.startHeight = (r.height / pr.height) * 100;
        drag.direction = getDirection(win, e);

        const isMove = !!topBar;
        const isResize = drag.direction && !topBar;
        if (!isMove && !isResize) return;

        activeWin = win;
        drag.mode = isMove ? "move" : "resize";

        win.style.transition = "none";

        disableIframes();
        createDragShield(drag.mode === "resize" ? cursors[drag.direction] || "default" : "move");

        const up = () => {
            activeWin = null;
            enableIframes();
            removeDragShield();
            document.removeEventListener("mousemove", move);
            document.removeEventListener("mouseup", up);
            gameScreen.style.cursor = "";
        };

        const move = (ev) => {
            const gs = gameScreen.getBoundingClientRect();
            if (
                ev.clientX < gs.left ||
                ev.clientX > gs.right ||
                ev.clientY < gs.top ||
                ev.clientY > gs.bottom
            ) {
                up();
                return;
            }

            const pr = container.getBoundingClientRect();
            const dx = ev.clientX - drag.startX;
            const dy = ev.clientY - drag.startY;

            const shield = document.getElementById("drag-shield");
            if (shield && drag.mode === "resize") {
                shield.style.cursor = cursors[drag.direction] || "default";
            }

            if (drag.mode === "move") {
                const x = ((ev.clientX - pr.left - drag.offsetX) / pr.width) * 100;
                const y = ((ev.clientY - pr.top - drag.offsetY) / pr.height) * 100;
                win.style.left = `${x}%`;
                win.style.top = `${y}%`;
                return;
            }

            if (drag.mode === "resize") {
                let w = drag.startWidth;
                let h = drag.startHeight;
                let l = drag.startLeft;
                let t = drag.startTop;

                const dxPct = (dx / pr.width) * 100;
                const dyPct = (dy / pr.height) * 100;

                if (drag.direction.includes("e")) w = drag.startWidth + dxPct;
                if (drag.direction.includes("s")) h = drag.startHeight + dyPct;
                if (drag.direction.includes("w")) {
                    w = drag.startWidth - dxPct;
                    l = drag.startLeft + dxPct;
                }
                if (drag.direction.includes("n")) {
                    h = drag.startHeight - dyPct;
                    t = drag.startTop + dyPct;
                }

                w = Math.max(w, 15);
                h = Math.max(h, 15);

                win.style.width = `${w}%`;
                win.style.height = `${h}%`;
                win.style.left = `${l}%`;
                win.style.top = `${t}%`;
            }
        };

        document.addEventListener("mousemove", move);
        document.addEventListener("mouseup", up);
    });
};
