import { Global, css } from '@emotion/react';

export default function GlobalStyles() {
  return (
    <Global styles={(t) => css`
      *, *::before, *::after { box-sizing: border-box; }
      html { scroll-behavior: smooth; }
      body { margin: 0; background: ${t.color.cream}; color: ${t.color.ink}; font-family: ${t.font.sans}; line-height: 1.5; -webkit-font-smoothing: antialiased; overflow-x: hidden; }
      h1, h2, h3, p, ul, ol, dl, dd { margin: 0; padding: 0; }
      ul, ol { list-style: none; }
      img, svg { display: block; max-width: 100%; }
      button { font: inherit; color: inherit; }
      :focus-visible { outline: 2px solid ${t.color.gold}; outline-offset: 3px; }
      .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
      .skip { position: absolute; left: 1rem; top: -4rem; z-index: 100; padding: .6rem 1rem; border-radius: 8px; background: ${t.color.gold}; color: ${t.color.deep}; font-weight: 700; text-decoration: none; }
      .skip:focus { top: 1rem; }
      @media (prefers-reduced-motion: reduce) {
        html { scroll-behavior: auto; }
        *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
      }
    `} />
  );
}
