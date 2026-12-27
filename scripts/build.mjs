import { existsSync } from "node:fs";
import { relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { build, context } from "esbuild";

const root = fileURLToPath(new URL("../", import.meta.url));
const options = {
  absWorkingDir: root,
  entryPoints: {
    index: "src/index.js",
    gallery: "src/gallery/index.js",
    "gallery-design-preview": "src/gallery/design-preview.js",
  },
  bundle: true,
  format: "esm",
  target: "es2024",
  loader: { ".lloom": "text" },
  outdir: "dist",
  logLevel: "info",
};

if (process.argv.includes("--dev")) {
  const workspace = resolve(root, "../..");
  const serveDir = existsSync(resolve(workspace, "packages/lloom-ui/package.json")) ? workspace : root;
  const page = [...relative(serveDir, root).split(sep).filter(Boolean), ""].join("/");
  const dev = await context(options);
  try {
    await dev.watch();
    const { port } = await dev.serve({ host: "127.0.0.1", port: 4173, servedir: serveDir });
    console.log(`lloom Design: http://127.0.0.1:${port}/${page}`);
  } catch (error) {
    await dev.dispose();
    throw error;
  }
} else {
  await build(options);
}
