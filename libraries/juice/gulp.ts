import fs from "node:fs";
import { fileURLToPath } from "node:url";
import gulp from "gulp";
import rename from "gulp-rename";
import * as dartSass from "sass";
import gulpSass from "gulp-sass";
import { dirname, resolve } from "node:path";
import postcss from "gulp-postcss";
import postcssRuntime from "postcss";
import autoprefixer from "autoprefixer";
import { collectDraftThemeEntries, collectThemeEntries, generateThemeArtifacts } from "./src/tools/theme-generator/index.ts";

const sass = gulpSass(dartSass);
const ROOT_DIR = dirname(fileURLToPath(import.meta.url));
const TEXTURE_SRC_ROOT = resolve(ROOT_DIR, "src/styles/textures");
const DIST_ROOT = resolve(ROOT_DIR, "dist");

const inlineSvgTextures = () => {
    return {
        postcssPlugin: "inline-svg-textures",
        Declaration(decl: { value?: string }) {
            if (!decl.value?.includes("url(")) return;

            decl.value = decl.value.replace(
                /url\((['"]?)\.\/(grid|hexa)\/svg\/([^'")]+\.svg)\1\)/g,
                (_match, _quote, category, file) => {
                    const filePath = resolve(TEXTURE_SRC_ROOT, category, "svg", file);
                    const svg = fs.readFileSync(filePath, "utf8")
                        .replace(/<\?xml[^?]*\?>/g, "")
                        .replace(/<!--[\s\S]*?-->/g, "")
                        .replace(/\s+/g, " ")
                        .trim();
                    const encoded = svg
                        .replace(/"/g, "'")
                        .replace(/[<>#%{}|\\^~\[\]`]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
                    return `url("data:image/svg+xml,${encoded}")`;
                }
            );
        },
    };
};

(inlineSvgTextures as unknown as { postcss?: boolean }).postcss = true;

const sassPipeline = () =>
    sass({ style: "compressed" }).on("error", (err: { message: string }) => {
        console.error("SASS ERROR:", err.message);
    });

const postcssPipeline = () => postcss([inlineSvgTextures(), autoprefixer()]);

const clean = async () => {
    await fs.promises.rm(DIST_ROOT, { recursive: true, force: true });
    await fs.promises.mkdir(DIST_ROOT, { recursive: true });
    await fs.promises.mkdir(resolve(DIST_ROOT, "themes"), { recursive: true });
};

const stylesCore = () => {
    return gulp
        .src(resolve(ROOT_DIR, "src/juice.core.scss"))
        .pipe(sassPipeline())
        .pipe(postcssPipeline())
        .pipe(rename("index.css"))
        .pipe(gulp.dest(DIST_ROOT));
};

const stylesPairs = () => {
    return gulp
        .src(resolve(ROOT_DIR, "src/juice.pairs.scss"))
        .pipe(sassPipeline())
        .pipe(postcssPipeline())
        .pipe(rename("pairs.css"))
        .pipe(gulp.dest(resolve(DIST_ROOT, "utilities")));
};

const stylesFonts = () => {
    return gulp
        .src(resolve(ROOT_DIR, "src/juice.fonts.scss"))
        .pipe(sassPipeline())
        .pipe(postcssPipeline())
        .pipe(rename("fonts.css"))
        .pipe(gulp.dest(DIST_ROOT));
};

const generateThemes = async () => {
    await generateThemeArtifacts();
};

const compileThemeStyles = async (themeId: string, srcRelative: string) => {
    const sourcePath = resolve(ROOT_DIR, srcRelative);
    const outputPath = resolve(DIST_ROOT, "themes", `${themeId}.css`);
    await fs.promises.mkdir(dirname(outputPath), { recursive: true });
    const sassResult = await dartSass.compileAsync(sourcePath, {
        loadPaths: [resolve(ROOT_DIR, "src")],
        style: "compressed",
    });
    const postcssResult = await postcssRuntime([inlineSvgTextures(), autoprefixer()]).process(sassResult.css, {
        from: sourcePath,
        to: outputPath,
    });

    await fs.promises.writeFile(outputPath, postcssResult.css);
};

const stylesThemes = async () => {
    const themeEntries = await collectThemeEntries();
    await Promise.all(themeEntries.map(({ id, src }) => compileThemeStyles(id, src)));
};

const stylesDraftThemes = async () => {
    const draftEntries = await collectDraftThemeEntries();
    await Promise.all(draftEntries.map(({ id, src }) => compileThemeStyles(`_draft/${id}`, src)));
};

const icons = () => {
    return gulp.src("./src/icons/**/*.svg").pipe(gulp.dest("./dist/icons"));
};

const manifest = async () => {
    const { createHash } = await import("node:crypto");
    const pkg = JSON.parse(await fs.promises.readFile(resolve(ROOT_DIR, "package.json"), "utf-8")) as {
        version: string;
    };
    const files: Record<string, { bytes: number; sha256: string }> = {};

    const collect = async (relativePath: string) => {
        const absolute = resolve(DIST_ROOT, relativePath);
        const buffer = await fs.promises.readFile(absolute);
        files[relativePath.replaceAll("\\", "/")] = {
            bytes: buffer.length,
            sha256: createHash("sha256").update(buffer).digest("hex")
        };
    };

    await collect("index.css");
    await collect("fonts.css");
    await collect("utilities/pairs.css");

    const themesRoot = resolve(DIST_ROOT, "themes");
    for (const entry of await fs.promises.readdir(themesRoot, { withFileTypes: true })) {
        if (entry.isFile() && entry.name.endsWith(".css")) {
            await collect(`themes/${entry.name}`);
        }
    }

    await fs.promises.writeFile(
        resolve(DIST_ROOT, "manifest.json"),
        JSON.stringify({ name: "@citrusworx/juiceui", version: pkg.version, files }, null, 2) + "\n"
    );
};

const watchAll = () => {
    gulp.watch(
        ["./src/**/*.scss", "./src/themes/**/*.yaml", "./src/themes/**/*.config.yaml"],
        gulp.series(generateThemes, gulp.parallel(stylesCore, stylesPairs, stylesFonts, stylesThemes, stylesDraftThemes))
    );
    gulp.watch("./src/icons/**/*.svg", icons);
};

export { clean };
export const build = gulp.series(
    clean,
    generateThemes,
    stylesCore,
    stylesPairs,
    stylesFonts,
    stylesThemes,
    stylesDraftThemes,
    icons,
    manifest
);
export const dev = gulp.series(
    generateThemes,
    stylesCore,
    stylesPairs,
    stylesFonts,
    stylesThemes,
    stylesDraftThemes,
    icons,
    manifest,
    watchAll
);
export default build;
