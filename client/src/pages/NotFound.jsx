import { Link } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

const NotFound = () => {
  useDocumentTitle("Page Not Found — FlowCRM");

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-4 text-center dark:bg-zinc-950">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-zinc-200 bg-white text-indigo-600 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-indigo-400">
        <Compass size={26} />
      </div>
      <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
        404 Error
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white">
        Page not found
      </h1>
      <p className="mt-2 max-w-md text-sm text-zinc-600 dark:text-zinc-400">
        The page you are looking for does not exist or has been moved.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
        >
          <ArrowLeft size={16} />
          Back to Website
        </Link>
        <Link
          to="/admin"
          className="inline-flex items-center rounded-xl border border-zinc-200 bg-white px-5 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
        >
          Open CRM
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
