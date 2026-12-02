import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { get } from '../services/api';
import { ArrowLeft } from 'lucide-react';

export default function InfoPage() {
  const { slug } = useParams();
  const [page, setPage] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    get<any[]>(`/public/pages/${slug}`).then(r => setPage(r?.[0] || null)).catch(() => setPage(null)).finally(() => setLoading(false));
  }, [slug]);

  const title = page?.TITLE_EN || slug?.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) || '';

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-brand-blue"><ArrowLeft size={15} /> Back</Link>
      {loading ? (
        <p className="py-10 text-center text-gray-400">Loading…</p>
      ) : page ? (
        <article className="card p-6 md:p-8">
          <h1 className="page-title mb-4">{title}</h1>
          <div className="leading-relaxed text-gray-700" dangerouslySetInnerHTML={{ __html: page.CONTENT_EN || page.CONTENT_BN || '' }} />
        </article>
      ) : (
        <div className="card p-10 text-center">
          <h1 className="page-title mb-3">{title}</h1>
          <p className="text-gray-500">Content for this section will be published soon.</p>
        </div>
      )}
    </div>
  );
}
