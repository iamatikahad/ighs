import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { get } from '../services/api';

// Renders CMS page content for the current path (about, history, mission, ...)
export default function CmsPage() {
  const { pathname } = useLocation();
  const slug = pathname.split('/').filter(Boolean)[0] || 'home';
  const [page, setPage] = useState<any>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setPage(null); setNotFound(false);
    get(`/public/pages/${slug}`).then(setPage).catch(() => setNotFound(true));
  }, [slug, pathname]);

  if (notFound) return <div className="py-20 text-center text-gray-500">Page not found</div>;
  if (!page) return <div className="py-20 text-center text-gray-400">Loading…</div>;

  return (
    <article className="mx-auto max-w-4xl">
      <h1 className="page-title mb-6">{page.TITLE_EN}</h1>
      {page.BODY_EN ? (
        <div className="prose max-w-none whitespace-pre-wrap text-gray-700 leading-relaxed" dangerouslySetInnerHTML={{ __html: sanitize(page.BODY_EN) }} />
      ) : (
        <p className="text-gray-500 italic">Content will be published soon. Please check back later.</p>
      )}
    </article>
  );
}

function sanitize(html: string) {
  // Basic XSS protection: strip script/event handlers before rendering CMS HTML
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/\son\w+\s*=\s*"[^"]*"/gi, '')
    .replace(/\son\w+\s*=\s*'[^']*'/gi, '')
    .replace(/javascript:/gi, '');
}
