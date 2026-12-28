import { libraryDrawings } from "./gallery/library-drawings.js";
import { EditorHistory } from "@lonyi/lloom-editor";
import { LloomEditor } from "./editor.js";
import { configName, editProjectConfig, mountProject, type ArtboardContent, type ProjectFiles } from "@lonyi/lloom-ui/project";
import { openProjectGallery } from "./gallery/workbench.js";
import { append } from "@lonyi/lloom-ui/review";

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
  const histories = new Map<string, EditorHistory>();
  const dirty = fileControls.querySelector<HTMLElement>("#dirty")!;
  const beforeUnload = (event: BeforeUnloadEvent) => {
    event.preventDefault();
    event.returnValue = true;
  };
  let downloadedSources = new Map(files.sources);
  let downloadedConfig = config;
  const updateModified = () => {
    modified = activeConfig !== downloadedConfig || downloadedSources.size !== files.sources.size ||
      [...files.sources].some(([name, source]) => downloadedSources.get(name) !== source);
    if (modified) window.addEventListener("beforeunload", beforeUnload);
    else window.removeEventListener("beforeunload", beforeUnload);
  };
  function downloads() {
    const pending = [...files.sources].filter(([name, text]) => downloadedSources.get(name) !== text)
      .map(([path, text]) => ({ path, download() {
        download(text, path.split("/").at(-1)!, "text/plain;charset=utf-8");
        downloadedSources.set(path, text);
        updateModified();
      } }));
    if (activeConfig !== downloadedConfig) pending.push({ path: configName, download() {
      download(activeConfig, configName, "application/json");
      downloadedConfig = activeConfig;
      updateModified();
    } });
    return pending;
  }
  fileControls.hidden = true;
  const project = mountProject(root, files, config, {
    gallery: input => openProjectGallery(root, project.view, input),
    saveStatus: () => "本地预览", downloads,
    async createPage(path, source) {
      files.sources.set(path, source);
      updateModified();
      project.refresh(files, activeConfig);
    },
    configure: ({ files: currentFiles, config, apply }) => ({
      label: "编辑工程配置",
      run: openDirectory => {
        let exported: string | undefined;
        editProjectConfig(project.view, currentFiles, config, {
          openDirectory,
          label: "应用到画布",
          validMessage: "配置有效，应用后仅更新当前画布。",
          download: draft => {
            download(draft, configName, "application/json");
            exported = draft;
            if (draft === activeConfig) {
              downloadedConfig = draft;
              updateModified();
              project.refreshStatus();
            }
          },
          apply(nextFiles, draft, directoryConfig) {
            const switching = nextFiles !== currentFiles;
            if (switching && modified && !window.confirm("当前工程有未下载的修改，仍要切换工程吗？"))
              throw new Error("已取消切换工程。");
            const updatedFiles = { ...nextFiles, libraries };
            apply(updatedFiles, draft);
            files = updatedFiles;
            activeConfig = draft;
            if (switching) {
              downloadedSources = new Map(files.sources);
              downloadedConfig = directoryConfig ?? "";
              histories.clear();
            }
            if (exported === draft) downloadedConfig = draft;
            updateModified();
            project.refreshStatus();
          },
          onClose: () => project.view.querySelector<HTMLElement>(openDirectory ? ".application-open" : ".application-config")?.focus(),
        });
      },
    }),
    source: (board, state, layer, object) => ({
      label: "编辑所选图层", disabled: !layer, run: () => { if (layer) editBoard(board, state, layer, object); },
    }),
  });

  function editBoard(board: ArtboardContent, state: string, layer: string, object?: string) {
    const { view } = project;
    const path = board.path;
    const source = files.sources.get(path)!;
    const history = histories.get(path) ?? new EditorHistory();
    histories.set(path, history);
    const updateFile = () => {
      updateModified();
      dirty.textContent = downloadedSources.get(path) === files.sources.get(path) ? "" : "有未下载的修改";
    };
    updateFile();
    const editorRoot = append(root, "div");
    editorRoot.className = "project-editor";
    view.hidden = true;
    fileControls.hidden = false;
    fileControls.querySelector("h1")!.textContent = path;
    const open = fileControls.querySelector<HTMLButtonElement>("#open")!;
    const save = fileControls.querySelector<HTMLButtonElement>("#download")!;
    open.hidden = true;
    save.onclick = async () => {
      if (!await editor.finishEditing()) return;
      const current = files.sources.get(path)!;
      download(current, path.split("/").at(-1)!, "text/plain;charset=utf-8");
      downloadedSources.set(path, current);
      updateFile();
    };
    const editor = new LloomEditor(editorRoot, source, {
      fileControls, history,
      documentOptions: project.documentOptions(path),
      onChange(next) { files.sources.set(path, next); updateFile(); fileControls.querySelector("#error")!.textContent = ""; },
      onError(error) { fileControls.querySelector("#error")!.textContent = error.message; },
      async onProject() {
        if (!await editor.finishEditing()) return;
        const target = editor.selectionTarget;
        editor.destroy();
        editorRoot.remove();
        fileControls.hidden = true;
        fileControls.querySelector("#error")!.textContent = "";
        view.hidden = false;
        const scope = target?.split(".") ?? [];
        project.refresh(files, activeConfig, scope.length > 1 && decodeURIComponent(scope[0]) === board.document.id &&
          scope[1] ? { layer: decodeURIComponent(scope[1]), target: scope.length > 2 ? target : undefined } : undefined);
        (view.querySelector<HTMLElement>(".page-source-action:enabled") ??
          view.querySelector<HTMLElement>(".project-back"))?.focus();
      },
    });
    editor.editLayer(board.document.id, state, layer, object);
  }
}
