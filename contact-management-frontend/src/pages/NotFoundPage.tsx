import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center px-6 text-center">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-bronze-500">Error 404</p>
        <h1 className="mt-3 text-4xl font-medium">Page not found</h1>
        <p className="mt-3 text-charcoal-500">The page you are looking for does not exist or has moved.</p>
        <Link
          to="/"
          className="mt-8 inline-flex rounded-xl bg-charcoal-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-charcoal-700"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
