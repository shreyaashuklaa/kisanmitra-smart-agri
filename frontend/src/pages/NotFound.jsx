import { Link } from "react-router-dom";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <div className="w-14 h-14 rounded-2xl bg-oat text-leaf flex items-center justify-center mb-4">
        <Compass className="w-7 h-7" />
      </div>
      <h1 className="font-serif text-3xl font-bold text-soil">Page not found</h1>
      <p className="text-soil-muted text-sm mt-2 max-w-md">
        The page you are looking for does not exist or may have been moved.
      </p>
      <Link
        to="/"
        className="mt-5 px-5 py-2.5 rounded-xl bg-leaf text-cream text-sm font-semibold hover:bg-leaf-dark"
      >
        Back to Dashboard
      </Link>
    </div>
  );
}
