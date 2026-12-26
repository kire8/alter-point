const fs = require("fs-extra");
const path = require("path");
const crypto = require("crypto");
const { minify: minifyHtml } = require("html-minifier-terser");
const esbuild = require("esbuild");
const CleanCSS = require("clean-css");

const cssMinifier = new CleanCSS({ level: 2, sourceMap: true });

const isWeb = process.argv.includes("--web");

const SRC_DIR = path.resolve(!isWeb ? "./src" : `temp-${crypto.randomUUID()}`);
const DIST_DIR = path.resolve(!isWeb ? "./dist" : "./dist_web");

if (isWeb) {
    fs.ensureDirSync(SRC_DIR);

    if (fs.existsSync("src")) {
        fs.copySync("src", SRC_DIR);
    }

    for (const file of ["index.html", "script.js"]) {
        const webFile = path.join("web", file);
        if (fs.existsSync(webFile)) {
            fs.copySync(webFile, path.join(SRC_DIR, file), { overwrite: true });
        }
    }
}

// files loaded dynamically, always copied with their original names
const SKIPPED_PATHS = ["assets/browser", "assets/favicon"];

const VALID_EXTENSIONS = [
    ".html",
    ".js",
    ".jsx",
    ".ts",
    ".tsx",
    ".mjs",
    ".cjs",
    ".css",
    ".png",
    ".jpg",
    ".jpeg",
    ".gif",
    ".svg",
    ".webp",
    ".mp3",
    ".wav",
    ".ogg",
    ".json",
];
const CODE_EXTENSIONS = [".html", ".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs", ".css"];

async function getAllFiles(dirPath, arrayOfFiles = []) {
    if (!fs.existsSync(dirPath)) return arrayOfFiles;
    const files = await fs.readdir(dirPath);
    for (const file of files) {
        const fullPath = path.join(dirPath, file);
        const stat = await fs.stat(fullPath);
        if (stat.isDirectory()) {
            await getAllFiles(fullPath, arrayOfFiles);
        } else {
            arrayOfFiles.push(fullPath);
        }
    }
    return arrayOfFiles;
}

function generateRandomName(ext) {
    return `${crypto.randomBytes(8).toString("hex")}${ext}`;
}

function isSkippedPath(filePath) {
    const relative = path.relative(SRC_DIR, filePath).replace(/\\/g, "/");
    return SKIPPED_PATHS.some((skipPath) => {
        const cleanSkip = skipPath.replace(/\\/g, "/").replace(/^\//, "");
        return relative === cleanSkip || relative.startsWith(cleanSkip + "/");
    });
}

function resolveDiskPath(currentFileDir, refPath) {
    const clean = refPath.split("?")[0];

    if (clean.startsWith("/")) {
        return path.resolve(SRC_DIR, "." + clean);
    }

    const relResolved = path.resolve(currentFileDir, clean);
    if (fs.existsSync(relResolved)) {
        return relResolved;
    }

    const srcResolved = path.resolve(SRC_DIR, clean);
    if (fs.existsSync(srcResolved)) {
        return srcResolved;
    }

    return relResolved;
}

async function runBundler() {
    console.log("📦 Starting build...");
    await fs.emptyDir(DIST_DIR);

    const allFiles = await getAllFiles(SRC_DIR);
    const renameRegistry = new Map();

    console.log(`📂 Total files found in ${path.basename(SRC_DIR)}: ${allFiles.length}`);

    for (const filePath of allFiles) {
        const ext = path.extname(filePath).toLowerCase();

        if (CODE_EXTENSIONS.includes(ext)) {
            const content = await fs.readFile(filePath, "utf8");
            const currentFileDir = path.dirname(filePath);

            const stringRegex = /(["'`])([^"'`\n\r]+?\.[a-zA-Z0-9]{2,5}(?:\?[^"'`]*)?)\1/g;
            let match;

            while ((match = stringRegex.exec(content)) !== null) {
                const originalString = match[2];

                if (
                    originalString.includes("${") ||
                    originalString.startsWith("http") ||
                    originalString.startsWith("//")
                ) {
                    continue;
                }

                const cleanPath = originalString.split("?")[0];
                const potentialExt = path.extname(cleanPath).toLowerCase();

                if (VALID_EXTENSIONS.includes(potentialExt)) {
                    const resolvedPath = resolveDiskPath(currentFileDir, cleanPath);

                    if (
                        fs.existsSync(resolvedPath) &&
                        !resolvedPath.endsWith("index.html") &&
                        !isSkippedPath(resolvedPath)
                    ) {
                        if (!renameRegistry.has(resolvedPath)) {
                            renameRegistry.set(resolvedPath, generateRandomName(potentialExt));
                        }
                    }
                }
            }
        }
    }

    console.log(`🔗 Referenced files to rename: ${renameRegistry.size}`);

    let copiedCount = 0;
    let droppedCount = 0;

    for (const filePath of allFiles) {
        const ext = path.extname(filePath).toLowerCase();
        const relativeDir = path.dirname(path.relative(SRC_DIR, filePath));
        const originalName = path.basename(filePath);

        const isEntryPoint = filePath.toLowerCase().endsWith("index.html");
        const isReferenced = renameRegistry.has(filePath);
        const isForceSkipped = isSkippedPath(filePath);

        if (!isEntryPoint && !isReferenced && !isForceSkipped) {
            droppedCount++;
            continue;
        }

        copiedCount++;

        const finalName = isReferenced ? renameRegistry.get(filePath) : originalName;
        const destPath = path.join(DIST_DIR, relativeDir, finalName);

        await fs.ensureDir(path.dirname(destPath));

        if (CODE_EXTENSIONS.includes(ext)) {
            let content = await fs.readFile(filePath, "utf8");
            const currentFileDir = path.dirname(filePath);

            const replacements = [];
            const stringRegex = /(["'`])([^"'`\n\r]+?\.[a-zA-Z0-9]{2,5}(?:\?[^"'`]*)?)\1/g;
            let match;

            while ((match = stringRegex.exec(content)) !== null) {
                const fullMatch = match[0];
                const quote = match[1];
                const originalString = match[2];

                const [cleanPath, query] = originalString.split("?");
                const resolvedPath = resolveDiskPath(currentFileDir, cleanPath);

                if (renameRegistry.has(resolvedPath)) {
                    const randomName = renameRegistry.get(resolvedPath);

                    const lastSlashIndex = Math.max(
                        cleanPath.lastIndexOf("/"),
                        cleanPath.lastIndexOf("\\"),
                    );
                    const prefix =
                        lastSlashIndex !== -1 ? cleanPath.slice(0, lastSlashIndex + 1) : "";
                    const queryString = query ? `?${query}` : "";

                    const finalString = `${prefix}${randomName}${queryString}`;

                    replacements.push({
                        original: fullMatch,
                        final: `${quote}${finalString}${quote}`,
                    });
                }
            }

            for (const r of replacements) {
                content = content.split(r.original).join(r.final);
            }

            if (ext === ".html") {
                content = await minifyHtml(content, {
                    collapseWhitespace: true,
                    removeComments: true,
                    minifyJS: true,
                    minifyCSS: true,
                });
            } else if (ext === ".css") {
                const minifiedCss = cssMinifier.minify(content);
                content = minifiedCss.styles || content;
            } else if ([".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs"].includes(ext)) {
                try {
                    const loader = ext.replace(".", "");
                    const result = await esbuild.transform(content, {
                        minify: true,
                        target: "es2022",
                        loader: loader === "js" ? "js" : loader,
                    });
                    content = result.code || content;
                } catch (e) {
                    console.error(`❌ Minification error in ${filePath}:`, e.message);
                }
            }

            await fs.writeFile(destPath, content, "utf8");
        } else {
            await fs.copy(filePath, destPath);
        }
    }

    console.log(
        `✅ Build finished! ${copiedCount} used files processed into ${path.basename(DIST_DIR)}, ${droppedCount} unused files dropped.`,
    );
}

runBundler().finally(() => {
    if (isWeb) {
        fs.removeSync(SRC_DIR);
    }
});
