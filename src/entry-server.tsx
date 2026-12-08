import { renderToString } from 'react-dom/server';
import App from './App';

/** Renders one page to HTML for the static pre-render (scripts/prerender.mjs). */
export function render(path: string): string {
  return renderToString(<App path={path} />);
}

export { headHtml, allPages, ORIGIN } from './site/seo';
export { href } from './site/lib';
