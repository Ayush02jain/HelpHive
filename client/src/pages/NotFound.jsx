import { Link } from "react-router-dom";

export function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 space-y-4">
      <h1 className="text-3xl font-bold text-hive-text">Page not found</h1>
      <p className="text-sm text-hive-muted max-w-md">
        The page you are looking for does not exist or may have moved.
      </p>
      <Link
        to="/board"
        className="px-4 py-2 rounded-lg bg-hive-primary text-white text-sm font-semibold hover:bg-hive-primary-hover"
      >
        Back to board
      </Link>
    </div>
  );
}
