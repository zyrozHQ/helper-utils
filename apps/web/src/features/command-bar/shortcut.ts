/** The event the page gets for Ctrl/Cmd+K, and the name of the flag that remembers it. */
export const OPEN_BAR = "helperutils:open-bar";

/**
 * Runs before the rest of the page's scripts, so the shortcut works from the first moment. The
 * flag stays set until the command bar is there to answer.
 */
export const shortcutScript = `addEventListener("keydown",(e)=>{if((e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==="k"){e.preventDefault();window["${OPEN_BAR}"]=true;dispatchEvent(new Event("${OPEN_BAR}"))}})`;
