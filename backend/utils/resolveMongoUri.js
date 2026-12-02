/**
 * Appends database name `medicohub` when the URI has no path after the host
 * (e.g. mongodb://127.0.0.1:27017). Leaves Atlas URIs that already include /dbname unchanged.
 */
export function resolveMongoUri(raw) {
  if (!raw || typeof raw !== "string") return null;
  const uri = raw.trim();
  if (!uri) return null;
  const hasDbInPath =
    /^mongodb(\+srv)?:\/\/[^/]+\/[^/?]+/.test(uri) ||
    /^mongodb:\/\/[^/]+:[0-9]+\/[^/?]+/.test(uri);
  if (hasDbInPath) return uri;
  return `${uri.replace(/\/$/, "")}/medicohub`;
}
