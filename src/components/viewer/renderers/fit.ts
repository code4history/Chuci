export function containSize(
  boxW: number,
  boxH: number,
  aspect: number
): { width: number; height: number } {
  if (boxW / aspect <= boxH) {
    return { width: boxW, height: boxW / aspect };
  }
  return { width: boxH * aspect, height: boxH };
}

/**
 * media を host の中に縦横比を保って収める。maxSize を渡すと、その大きさ（元の解像度）を
 * 超えて引き伸ばさない。
 */
export function observeContainedSize(
  host: HTMLElement,
  media: HTMLElement,
  aspect: number,
  maxSize?: { width: number; height: number }
): () => void {
  const resize = () => {
    const rect = host.getBoundingClientRect();
    const width = maxSize ? Math.min(rect.width, maxSize.width) : rect.width;
    const height = maxSize ? Math.min(rect.height, maxSize.height) : rect.height;
    const size = containSize(width, height, aspect);
    media.style.width = `${size.width}px`;
    media.style.height = `${size.height}px`;
  };
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  return () => observer.disconnect();
}
