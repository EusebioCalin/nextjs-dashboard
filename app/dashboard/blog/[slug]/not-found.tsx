import Link from "next/link";

export default function BlogPostNotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <h2 className="text-2xl font-bold text-red-600">Article Not Found</h2>
      <p className="mt-2 text-gray-600">
        We couldn&apos;t find the blog post you were looking for. It may have been
        moved or deleted.
      </p>
      <Link
        href="/dashboard/blog"
        className="mt-6 rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
      >
        Back to Blog Index
      </Link>
    </div>
  );
}
