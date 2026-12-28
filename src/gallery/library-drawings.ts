import controls from "@lonyi/lloom-ui/docs/components/controls.lloom";
import gallery from "@lonyi/lloom-ui/docs/pages/gallery.lloom";
import layout from "@lonyi/lloom-ui/docs/components/layout.lloom";
import navigation from "@lonyi/lloom-ui/docs/components/navigation.lloom";
import page from "@lonyi/lloom-ui/docs/pages/page.lloom";
import panel from "@lonyi/lloom-ui/docs/components/panel.lloom";
import project from "@lonyi/lloom-ui/docs/pages/project.lloom";
import proof from "@lonyi/lloom-ui/docs/pages/proof.lloom";
import shell from "@lonyi/lloom-ui/docs/components/shell.lloom";
import studio from "@lonyi/lloom-ui/docs/examples/studio.lloom";
import theme from "@lonyi/lloom-ui/docs/components/theme.lloom";
import wave from "@lonyi/lloom-ui/docs/examples/wave.lloom";
import type { GalleryFile } from "@lonyi/lloom-ui/gallery-catalog";

export const libraryDrawings: readonly GalleryFile[] = Object.entries({
  "components/controls": controls,
  "pages/gallery": gallery,
  "components/layout": layout,
  "components/navigation": navigation,
  "pages/page": page,
  "components/panel": panel,
  "pages/project": project,
  "pages/proof": proof,
  "components/shell": shell,
  "examples/studio": studio,
  "components/theme": theme,
  "examples/wave": wave,
}).map(([name, source]) => ({ path: "@lonyi/lloom-ui/docs/" + name + ".lloom", source, dependency: true }));
