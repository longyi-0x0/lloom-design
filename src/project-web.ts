import { libraryDrawings } from "./gallery/library-drawings.js";
import { LloomEditor } from "./editor.js";
import { configName, type ArtboardContent, type ProjectFiles } from "./project-data.js";
import { editProjectConfig } from "./project-config.js";
import { mountProject } from "./project-view.js";
import { openProjectGallery } from "./gallery/workbench.js";
import { append } from "./review.js";

async function fetchText(url: URL) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("无法读取 " + url.pathname);
  return response.text();
}

function download(source: string, name: string, type: string) {
  const url = URL.createObjectURL(new Blob([source], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function startProject(root: HTMLElement, fileControls: HTMLElement) {
  const trails = new URLSearchParams(location.search).get("example") === "trails";
  const example = new URL(trails ? "../examples/design-project/" : "../examples/wave/", import.meta.url);
  const path = trails ? "trails.lloom" : "application.lloom";
  const [config, artwork] = await Promise.all([configName, path].map(name => fetchText(new URL(name, example))));
  const libraries = new Map(libraryDrawings.map(({ path, source }) => [path, source]));
  let files: ProjectFiles = { libraries, sources: new Map([[path, artwork]]), overlays: new Map() };
  let activeConfig = config;
  let modified = false;
  let downloadedSources = new Map(files.sources);
  let downloadedConfig = config;
  const updateModified = () => {
    modified = activeConfig !== downloadedConfig || downloadedSources.size !== files.sources.size ||
      [...files.sources].some(([name, source]) => downloadedSources.get(name) !== source);
  };
  fileControls.hidden = true;
  const project = mountProject(root, files, config, {
    gallery: input => openProjectGallery(root, project.view, input),
    saveStatus: () => modified ? "有未下载的修改" : "已保存",
    async createPage(path, source) {
      files.sources.set(path, source);
      download(source, path, "text/plain;charset=utf-8");
      downloadedSources.set(path, source);
      updateModified();
      project.refresh(files, activeConfig);
    },
    configure: ({ files: currentFiles, config, apply }) => ({
      label: "编辑工程配置",
      run: openDirectory => editProjectConfig(project.view, currentFiles, config, {
        openDirectory,
        label: "应用到画布",
        validMessage: "配置有效，应用后仅更新当前画布。",
        download: draft => {
          download(draft, configName, "application/json");
          downloadedConfig = draft;
          updateModified();
        },
        apply(nextFiles, draft, directoryConfig) {
          if (directoryConfig !== undefined && modified && !window.confirm("当前工程有未下载的修改，仍要切换工程吗？"))
            throw new Error("已取消切换工程。");
          const updatedFiles = { ...nextFiles, libraries };
          apply(updatedFiles, draft);
          files = updatedFiles;
          activeConfig = draft;
          if (directoryConfig !== undefined) {
            downloadedSources = new Map(files.sources);
            downloadedConfig = draft;
          }
          updateModified();
        },
        onClose: () => project.view.querySelector<HTMLElement>(openDirectory ? ".application-open" : ".application-config")?.focus(),
      }),
    }),
    source: (board, state, layer) => ({
      label: "编辑所选图层", disabled: !layer, run: () => { if (layer) editBoard(board, state, layer); },
    }),
  });

  function editBoard(board: ArtboardContent, state: string, layer: string) {
    const { view } = project;
    const path = board.path;
    const source = files.sources.get(path)!;
    const editorRoot = append(root, "div");
    editorRoot.className = "project-editor";
    view.hidden = true;
    fileControls.hidden = false;
    fileControls.querySelector("h1")!.textContent = path;
    const open = fileControls.querySelector<HTMLButtonElement>("#open")!;
    const save = fileControls.querySelector<HTMLButtonElement>("#download")!;
    open.hidden = true;
    save.onclick = () => {
      const current = files.sources.get(path)!;
      download(current, path.split("/").at(-1)!, "text/plain;charset=utf-8");
      downloadedSources.set(path, current);
      updateModified();
    };
    const editor = new LloomEditor(editorRoot, source, {
      fileControls,
      documentOptions: project.documentOptions(path),
      onChange(next) { files.sources.set(path, next); updateModified(); },
      onError(error) { fileControls.querySelector("#error")!.textContent = error.message; },
      onProject() {
        editor.destroy();
        editorRoot.remove();
        fileControls.hidden = true;
        fileControls.querySelector("#error")!.textContent = "";
        view.hidden = false;
        project.refresh(files, activeConfig);
        (view.querySelector<HTMLElement>(".page-workspace-options button:last-child:not([disabled])") ??
          view.querySelector<HTMLElement>(".project-back"))?.focus();
      },
    });
    editor.openRegion(board.document.id, undefined, state);
    editor.editLayer(board.document.id, state, layer);
  }
}
