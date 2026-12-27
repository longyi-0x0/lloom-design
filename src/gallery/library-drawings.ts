import constraints from "@lonyi/lloom-ui/docs/pages/constraints.lloom";
import controls from "@lonyi/lloom-ui/docs/components/controls.lloom";
import events from "@lonyi/lloom-ui/docs/pages/events.lloom";
import gallery from "@lonyi/lloom-ui/docs/pages/gallery.lloom";
import layout from "@lonyi/lloom-ui/docs/components/layout.lloom";
import navigation from "@lonyi/lloom-ui/docs/components/navigation.lloom";
import panel from "@lonyi/lloom-ui/docs/components/panel.lloom";
import project from "@lonyi/lloom-ui/docs/pages/project.lloom";
import proof from "@lonyi/lloom-ui/docs/pages/proof.lloom";
import shell from "@lonyi/lloom-ui/docs/pages/shell.lloom";
import studio from "@lonyi/lloom-ui/docs/pages/studio.lloom";
import theme from "@lonyi/lloom-ui/docs/components/theme.lloom";
import wave from "@lonyi/lloom-ui/docs/pages/wave.lloom";
import type { GalleryFile } from "@lonyi/lloom-ui/gallery-catalog";

export const libraryDrawings: readonly GalleryFile[] = Object.entries({
  "pages/constraints": constraints,
  "components/controls": controls,
  "pages/events": events,
  "pages/gallery": gallery,
  "components/layout": layout,
  "components/navigation": navigation,
  "components/panel": panel,
  "pages/project": project,
  "pages/proof": proof,
  "pages/shell": shell,
  "pages/studio": studio,
  "components/theme": theme,
  "pages/wave": wave,
}).map(([name, source]) => ({ path: "@lonyi/lloom-ui/docs/" + name + ".lloom", source, dependency: true }));
