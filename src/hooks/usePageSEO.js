import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const ROUTE_META = {
  '/': {
    title: 'Dashboard — Smart Liquid Glass Bucket List & Life Planner',
    description:
      'View your life dashboard, completion progress, AI-prioritized goals, quick capture, and recent achievements in BucketList AI.',
  },
  '/bucket-list': {
    title: 'Bucket List — Track, Filter & Complete Life Goals',
    description:
      'Manage your bucket list items with multi-criteria search, custom filter presets, subtasks, Focus Mode, and handwritten scribble completion.',
  },
  '/categories': {
    title: 'Categories — Organize Movies, Travel, Skills & Custom Goals',
    description:
      'Create, nest, reorder, and AI-prioritize custom bucket list categories with tailored icons, colors, and layouts.',
  },
  '/statistics': {
    title: 'Statistics & Achievement Timeline — Personal Progress',
    description:
      'Analyze real-time completion rates, streaks, weekly and monthly activity charts, and your chronological achievement timeline.',
  },
  '/customization': {
    title: 'Customization Studio — Liquid Glass, Scribble & Layout Controls',
    description:
      'Customize Liquid Glass opacity, blur, theme palettes, typography, button styles, scribble strokes, and dashboard widgets live.',
  },
  '/settings': {
    title: 'Settings — OpenRouter AI & LocalStorage Backup',
    description:
      'Configure OpenRouter AI models, system prompts, and export or import portable JSON and CSV backups stored locally in your browser.',
  },
};

function setMetaTag(selector, attrName, attrValue, content) {
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function usePageSEO(appName = 'BucketList AI') {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = ROUTE_META[pathname] || ROUTE_META['/'];
    const fullTitle = `${appName || 'BucketList AI'} | ${meta.title}`;
    document.title = fullTitle;

    setMetaTag('meta[name="description"]', 'name', 'description', meta.description);
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', meta.description);
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', fullTitle);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', meta.description);
  }, [pathname, appName]);
}
