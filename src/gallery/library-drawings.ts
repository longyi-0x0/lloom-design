import constraints from "@lonyi/lloom-ui/constraints.lloom";
import controls from "@lonyi/lloom-ui/controls.lloom";
import events from "@lonyi/lloom-ui/events.lloom";
import gallery from "@lonyi/lloom-ui/gallery.lloom";
import navigation from "@lonyi/lloom-ui/navigation.lloom";
import panel from "@lonyi/lloom-ui/panel.lloom";
import project from "@lonyi/lloom-ui/project.lloom";
import proof from "@lonyi/lloom-ui/proof.lloom";
import shell from "@lonyi/lloom-ui/shell.lloom";
import studio from "@lonyi/lloom-ui/studio.lloom";
import theme from "@lonyi/lloom-ui/theme.lloom";
import wave from "@lonyi/lloom-ui/wave.lloom";
import type { GalleryFile } from "@lonyi/lloom-ui/gallery-catalog";

export const libraryDrawings: readonly GalleryFile[] = Object.entries({
  constraints, controls, events, gallery, navigation, panel, project, proof, shell, studio, theme, wave,
}).map(([name, source]) => ({ path: "@lonyi/lloom-ui/" + name + ".lloom", source, dependency: true }));
