/**
 * Host half of the workspace-tree bundle.
 *
 * The plugin is deliberately client-only: the virtual category tree, tag and
 * color metadata live in the browser localStorage, so the host needs no
 * service or log file. The empty host plugin exists so the bundle can be
 * mounted through the normal profile patch mechanism.
 */
export const name = 'workspace-tree'

export function apply() {
  // Client behavior is registered by ./client.js on the web platform.
}
