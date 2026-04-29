/** Arguments used to create a terminal subagent pane once the rightmost pane is focused. */
export const CMUX_NEW_AGENT_PANE_ARGS = ["new-pane", "--type", "terminal", "--direction", "right"] as const;

/** Extract all cmux refs of the requested kind from CLI output. */
export function cmuxRefs(output: string, kind: "pane" | "surface"): string[] {
  return [...output.matchAll(new RegExp(`${kind}:[0-9]+`, "g"))].map(match => match[0]);
}

/** Return the last pane listed by cmux, which corresponds to the rightmost pane in `cmux list-panes` order. */
export function rightmostCmuxPaneRef(listPanesOutput: string): string | undefined {
  return cmuxRefs(listPanesOutput, "pane").at(-1);
}

/**
 * Create a new terminal pane at the far-right edge of the current cmux workspace.
 *
 * cmux `new-pane --direction right` splits relative to the currently focused pane.
 * To make placement deterministic, first focus the current rightmost pane and then
 * split to its right.
 */
export async function createRightmostCmuxPane(execFileText: (file: string, args: string[]) => Promise<string>): Promise<string> {
  const paneList = await execFileText("cmux", ["list-panes"]);
  const rightmostPane = rightmostCmuxPaneRef(paneList);
  if (rightmostPane) {
    await execFileText("cmux", ["focus-pane", "--pane", rightmostPane]);
  }
  return execFileText("cmux", [...CMUX_NEW_AGENT_PANE_ARGS]);
}
