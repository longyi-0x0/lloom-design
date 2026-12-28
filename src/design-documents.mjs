import { projectSizeResolver, readDesignProject } from "@lonyi/lloom-project";
import { libraryDrawings } from "./gallery/library-drawings.js";

const repository = new URL("../", import.meta.url);
const uiDocs = new URL("../../packages/lloom-ui/docs/", repository);
const uiPackage = new URL("../../packages/lloom-ui/", repository);
const codexDocs = new URL("../lloom-codex/docs/", repository);
const vscodeDocs = new URL("../lloom-vscode/docs/", repository);
const uiFile = (section, name) => new URL(section + "/" + name + ".lloom", uiDocs);
const component = name => uiFile("components", name);
const page = name => uiFile("pages", name);
const designFiles = (...names) => names.map(name => new URL("docs/" + name + ".lloom", repository));
const codexFiles = (...names) => names.map(name => new URL(name + ".lloom", codexDocs));
const library = new Map(libraryDrawings.map(({ path, source }) => [
  new URL(path.slice("@lonyi/lloom-ui/".length), uiPackage).href, source,
]));

export const designDocuments = {
  variants: new URL("examples/canvas-variants.lloom", repository),
  panel: component("panel"),
  vscode: new URL("project.lloom", vscodeDocs),
  "vscode-gallery": new URL("file.lloom", vscodeDocs),
  application: page("project"),
  design: new URL("docs/index.lloom", repository),
  gallery: new URL("docs/web/gallery.lloom", repository),
};

const shared = [component("controls"), component("navigation"), component("shell"), component("theme"), uiFile("examples", "wave")];
const studio = [page("proof"), uiFile("examples", "studio")];
const dependencies = new Map([
  [designDocuments.vscode.href, [...shared, ...studio]],
  [designDocuments["vscode-gallery"].href, [designDocuments.panel]],
  [designDocuments.application.href, shared],
  [designDocuments.design.href, [
    ...shared, ...studio, page("page"), designDocuments.application, designDocuments.panel,
    designDocuments.vscode, designDocuments["vscode-gallery"],
    ...codexFiles("browser", "cards", "covers", "examples", "file", "gallery", "inline", "project"),
    ...designFiles("mobile/project", "desktop/project", "desktop/start", "desktop/login", "desktop/workspace",
      "web/login", "web/project", "lib/design", "lib/login", "lib/tasks"),
  ]],
  [designDocuments.gallery.href, [page("gallery"), designDocuments.panel, ...designFiles("web/gallery-workbench")]],
]);
const missingSize = projectSizeResolver();

function projectRoot(url) {
  if (url.href.startsWith(uiDocs.href) || url.pathname.endsWith("/examples/canvas-variants.lloom")) return;
  return [codexDocs, vscodeDocs, repository].find(root => url.href.startsWith(root.href));
}

async function readSource(url) {
  const source = library.get(url.href);
  if (source !== undefined) return source;
  const response = await fetch(url);
  if (!response.ok) throw new Error("无法读取 " + url.pathname);
  return response.text();
}

export async function loadDesignDocument(url, localSource) {
  const files = dependencies.get(url.href) ?? [];
  const roots = new Set([url, ...files].map(projectRoot).filter(Boolean));
  const [source, imports, configs] = await Promise.all([
    localSource ?? readSource(url),
    Promise.all(files.map(async file => [file.href, { id: file.href, source: await readSource(file) }])),
    Promise.all([...roots].map(async root => {
      const config = readDesignProject(await readSource(new URL("lloom.design.json", root)));
      return [root, projectSizeResolver(config.platforms)];
    })),
  ]);
  const byId = new Map(imports);
  const sizes = new Map(configs);
  return {
    source,
    options: {
      id: url.href,
      resolveRegionSize(region, importer) {
        const root = projectRoot(new URL(importer ?? url.href));
        return (sizes.get(root) ?? missingSize)(region);
      },
      resolveImport(specifier, importer) {
        const alias = "@lonyi/lloom-ui/";
        const id = specifier.startsWith(alias)
          ? new URL(specifier.slice(alias.length), uiPackage)
          : new URL(specifier, importer);
        return byId.get(id.href);
      },
    },
  };
}
