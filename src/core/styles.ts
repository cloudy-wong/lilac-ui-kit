/** 所有组件 Shadow DOM 共享的基础样式（只使用语义变量）。 */
export const BASE_CSS = `
:host { box-sizing: border-box; font-family: var(--lilac-font-sans); color: var(--lilac-color-text); -webkit-tap-highlight-color: transparent; }
:host([hidden]) { display: none !important; }
*, *::before, *::after { box-sizing: border-box; }
button, input, select, textarea { font: inherit; color: inherit; }
button { cursor: pointer; }
a { color: inherit; }
[hidden] { display: none !important; }
.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
:focus-visible { outline: 3px solid var(--lilac-focus-color, var(--lilac-color-primary)); outline-offset: 2px; }
svg { display: block; flex: none; }
`;
