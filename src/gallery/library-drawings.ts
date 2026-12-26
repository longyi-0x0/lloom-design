import gallery from "@lonyi/lloom-ui/gallery.lloom";
import panel from "@lonyi/lloom-ui/panel.lloom";
import type { GalleryFile } from "@lonyi/lloom-ui/gallery-catalog";

export const libraryDrawings: readonly GalleryFile[] = [
  { path: "@lonyi/lloom-ui/gallery.lloom", source: gallery, dependency: true },
  { path: "@lonyi/lloom-ui/panel.lloom", source: panel, dependency: true },
];
