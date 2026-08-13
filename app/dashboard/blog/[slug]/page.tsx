import Breadcrumbs from "@/app/ui/invoices/breadcrumbs";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { getAllPosts, getPostBySlug } from "@/app/lib/blog";
import LikeButton from "@/app/ui/blog/like-button";
import { ErrorButton } from "@/app/ui/blog/error-button";

export async function generateStaticParams() {
  console.log("Generating static params for blog posts...");
  const posts = await getAllPosts();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  console.log("generateMetadata params", params);
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return {
      title: "Post Not Found",
    };
  }
  return {
    title: `${post.title} | My Dashboard Blog`,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      publishedTime: post.date,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
    },
  };
}

export default async function BlogPostPage(
  props: PageProps<"/dashboard/blog/[slug]">,
) {
  const params = await props.params;

  console.log(" params", params);
  const { slug } = params;

  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <main>
      <Breadcrumbs
        breadcrumbs={[
          { label: "Posts", href: "/dashboard/blog" },
          {
            label: `${post.title}`,
            href: `/dashboard/blog/${slug}`,
            active: true,
          },
        ]}
      />
      <article className="mx-auto max-w-2xl py-8">
        <header className="mb-6 border-b pb-4">
          <h1 className="text-3xl font-bold text-gray-900">{post.title}</h1>
          <time className="text-sm text-gray-500">{post.date}</time>
        </header>
        <div className="prose text-gray-700">{post.content}</div>
      </article>
      <LikeButton />
      <ErrorButton />
    </main>
  );
}
