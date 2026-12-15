import type { ModelEntry } from "./types";

/** Text-to-video only: the platform exposes no image/reference variant for 4.5 Preview.
    `resolution: "480p"` is the draft mode — the shared mapper sends it as-is. */
export const kling45Preview: ModelEntry = {
  id: "kling-4.5-preview",
  surface: "video",
  label: "Kling 4.5 Preview",
  roles: {},
  settings: {
    aspectRatio: {
      type: "enum",
      values: ["21:9", "16:9", "4:3", "1:1", "3:4", "9:16"],
      default: "16:9",
    },
    resolution: { type: "enum", values: ["480p", "1080p"], default: "1080p" },
    duration: { type: "range", min: 3, max: 45, default: 10 },
  },
  paths: { text: "kling-video/v4.5-preview/text-to-video" },
};
