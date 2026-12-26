export const getRandomNumber = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const createAnalytics = (x, y, width, height, name) => {
    return create(
        "div",
        {
            className: "analytic-container",
            style: `top: ${x}%; left: ${y}%; width: ${width}%; height: ${height}%;`,
        },
        [
            create("div", { className: "badge" }, [
                create("span", { className: "name", textContent: name }),
            ]),
        ],
    );
};

export const topThisWindow = (win) => {
    const container = win.parentNode;
    const windows = [...container.children].filter((el) =>
        el.classList.contains("application-window"),
    );

    windows.sort((a, b) => {
        if (a === win) return 1;
        if (b === win) return -1;

        const zA = parseInt(window.getComputedStyle(a).zIndex) || 100;
        const zB = parseInt(window.getComputedStyle(b).zIndex) || 100;
        return zA - zB;
    });

    windows.forEach((target, index) => {
        target.style.zIndex = 100 + index + 1;
    });
};

export const create = (tag = "div", options = {}, children = []) => {
    const node = Object.assign(document.createElement(tag), options);

    if (children.length) {
        node.append(...children);
    }

    return node;
};

export const createSVG = (options = {}, pathD = "") => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");

    Object.entries(options).forEach(([key, value]) => {
        svg.setAttribute(key, value);
    });

    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");

    path.setAttribute("d", pathD);

    if (options.fill) {
        path.setAttribute("fill", options.fill);
    }

    svg.append(path);

    return svg;
};

export const createAppInWindow = (data) => {
    const node = create("div", { className: "inwindow-app" }, [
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

export function findPath(fileSystem, targetId) {
    const registry = new Map(fileSystem.map((item) => [item.id, item]));

    const visited = new Set();

    function dfs(currentId, currentPath) {
        if (visited.has(currentId)) return null;
        visited.add(currentId);

        const node = registry.get(currentId);
        if (!node) return null;

        const newPath = [...currentPath, currentId];

        if (currentId === targetId) return newPath;

        if (Array.isArray(node.content)) {
            for (const childId of node.content) {
                const result = dfs(childId, newPath);
                if (result) return result;
            }
        }

        return null;
    }

    return dfs(0, []);
}
