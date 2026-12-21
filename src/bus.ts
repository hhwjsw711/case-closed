/** Small signals from the things on the desk to whoever is guiding the visitor. */
export type Sign = "ran" | "read" | "jumped" | "answered" | "heard" | "printed" | "copied";
export const tell = (s: Sign) => dispatchEvent(new CustomEvent("cc", { detail: s }));
export const listen = (f: (s: Sign) => void) => { const h = (e: Event) => f((e as CustomEvent<Sign>).detail); addEventListener("cc", h); return () => removeEventListener("cc", h); };
