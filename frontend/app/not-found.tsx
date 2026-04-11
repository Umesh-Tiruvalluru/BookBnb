import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="text-center">
        <h1 className="font-heading text-8xl font-bold text-[#060606] mb-4">404</h1>
        <p className="section-label mb-3">Page Not Found</p>
        <p className="text-[#060606]/50 max-w-md mb-8">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/">
            <button className="btn-filled">Go Home</button>
          </Link>
          <Link href="/properties">
            <button className="btn-outlined">Browse Properties</button>
          </Link>
        </div>
      </div>
    </div>
  );
}
