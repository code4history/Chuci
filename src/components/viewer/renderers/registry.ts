import type { MediaType } from "@/core/media-item";
import { loadLazyModule } from "@/utils/lazy-module";
import type { MediaRenderer } from "./types";
import { ImageRenderer } from "./image-renderer";
import { VideoRenderer } from "./video-renderer";
import { YoutubeRenderer } from "./youtube-renderer";

class UnsupportedRenderer implements MediaRenderer {
  constructor(private readonly type: MediaType) {}

  async mount(): Promise<void> {
    throw new Error(`Unsupported media type: ${this.type}`);
  }

  unmount(): void {}
}

export async function createRenderer(type: MediaType): Promise<MediaRenderer> {
  switch (type) {
    case "image":
      return new ImageRenderer();
    // Everything that draws with three.js is loaded on first use, so a page of images, videos and
    // YouTube links never fetches it.
    case "panorama": {
      const { PanoramaRenderer } = await loadLazyModule(() => import("./panorama-renderer"), "panorama renderer");
      return new PanoramaRenderer();
    }
    case "video":
      return new VideoRenderer();
    case "youtube":
      return new YoutubeRenderer();
    case "3dmodel": {
      const { ModelRenderer } = await loadLazyModule(() => import("./model-renderer"), "3D model renderer");
      return new ModelRenderer();
    }
    case "gaussian": {
      const { GaussianRenderer } = await loadLazyModule(() => import("./gaussian-renderer"), "Gaussian splat renderer");
      return new GaussianRenderer();
    }
    default:
      return new UnsupportedRenderer(type);
  }
}
