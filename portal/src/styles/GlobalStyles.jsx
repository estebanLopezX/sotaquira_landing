import { Global, css } from '@emotion/react';

export default function GlobalStyles() {
  return (
    <Global styles={(t) => css`
      *, *::before, *::after { box-sizing: border-box; }
      html.lenis, html.lenis body { height: auto; }
      .lenis.lenis-smooth { scroll-behavior: auto !important; }
      .lenis.lenis-stopped { overflow: hidden; }
      body { margin: 0; background: ${t.color.deep}; color: ${t.color.warm}; font-family: ${t.font.sans}; line-height: 1.5; -webkit-font-smoothing: antialiased; overflow-x: clip; }
      h1, h2, h3, p, ul, ol, dl, dd { margin: 0; padding: 0; }
      ul, ol { list-style: none; }
      img, svg { display: block; max-width: 100%; }
      button { font: inherit; color: inherit; }
      :focus-visible { outline: 2px solid ${t.color.goldLt}; outline-offset: 3px; }
      .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
      .skip { position: fixed; left: 1rem; top: -4rem; z-index: 200; padding: .6rem 1rem; border-radius: 8px; background: ${t.color.gold}; color: ${t.color.deep}; font-weight: 700; text-decoration: none; }
      .skip:focus { top: 1rem; }
      @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; scroll-behavior: auto !important; }
      }
      html[data-movimiento='reducido'] *, html[data-movimiento='reducido'] *::before, html[data-movimiento='reducido'] *::after {
        animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important;
      }
    `} />
  );
}
