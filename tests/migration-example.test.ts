import { expect, test, vi } from "vitest";
import "../src/index";
import type { GenerateOptions, MediaItemInput } from "../src/index";

// docs/api/chuci.md の「Migrating to 2.0」の例が型検査を通ることを tsc --noEmit で確かめる
test("the migration example type-checks and opens the viewer", () => {
  const viewer = document.createElement("cc-viewer");
  document.body.append(viewer);
  const open = vi.spyOn(viewer, "open").mockImplementation(() => {});

  const items: MediaItemInput[] = [
    { url: "photo.jpg", type: "image", caption: "A photo" },
    { url: "next.jpg", type: "image", caption: "Next photo" }
  ];
  viewer.open(items, 0, { loop: true });
  const options: GenerateOptions = { maxSize: 128 };

  expect(open).toHaveBeenCalledWith(items, 0, { loop: true });
  expect(options.maxSize).toBe(128);
});
