/** A lazily loaded part of the package (a separate chunk) could not be fetched or evaluated. */
export class LazyModuleError extends Error {
  constructor(what: string, cause: unknown) {
    const reason = cause instanceof Error ? cause.message : String(cause);
    super(`Failed to load the ${what} (${reason})`, { cause });
    this.name = "LazyModuleError";
  }
}

/**
 * Load a chunk with `import()`, turning a failure into a `LazyModuleError` that says what was
 * being loaded. A failed load is never remembered here: the next call tries again, so a page that
 * was offline for one slide can open the same slide later. Loading a chunk that is already in
 * memory costs nothing, because the module system keeps it.
 */
export async function loadLazyModule<T>(load: () => Promise<T>, what: string): Promise<T> {
  try {
    return await load();
  } catch (error) {
    throw new LazyModuleError(what, error);
  }
}
