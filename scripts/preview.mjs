import { build } from "esbuild";
import { readFile, mkdir, copyFile } from "node:fs/promises";
import postcss from "postcss";
import tailwind from "@tailwindcss/postcss";
const result = await build({
  entryPoints: ["preview/client.tsx"],
  bundle: true,
  minify: true,
  write: false,
  outdir: "dist/client",
  loader: { ".woff2": "dataurl", ".woff": "dataurl" },
  define: { "process.env.NODE_ENV": '"production"' },
});
const output = (ext) =>
  result.outputFiles.find((f) => f.path.endsWith(ext)).text;
const styles = await postcss([tailwind({ optimize: true })]).process(
  await readFile("app/globals.css", "utf8"),
  { from: "app/globals.css" },
);
const assets = {
  mentorArtwork: (await readFile("public/mentors.webp")).toString("base64"),
  hallArtwork: (await readFile("public/workshop-hall.webp")).toString("base64"),
  campusArtwork: (await readFile("public/campus-poster.webp")).toString(
    "base64",
  ),
  bundle: output(".js"),
  css: output(".css") + styles.css,
  icon: await readFile("app/icon.svg", "utf8"),
};
await build({
  entryPoints: ["preview/worker.ts"],
  platform: "browser",
  bundle: true,
  minify: true,
  format: "esm",
  outfile: "dist/server/index.js",
  define: Object.fromEntries(
    Object.entries(assets).map(([k, v]) => [k, JSON.stringify(v)]),
  ),
});
await mkdir("dist/.openai", { recursive: true });
await copyFile(".openai/hosting.json", "dist/.openai/hosting.json");
