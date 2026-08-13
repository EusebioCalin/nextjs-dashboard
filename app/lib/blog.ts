export type BlogPost = {
  slug: string;
  title: string;
  content: string;
  excerpt: string;
  date: string;
};

const posts: BlogPost[] = [
  {
    slug: 'hello-world',
    title: 'Hello World: Next.js App Router',
    excerpt: 'An introduction to the modern Next.js component model.',
    content: 'Full content for the Hello World post goes here...',
    date: '2026-01-15',
  },
  {
    slug: 'mastering-server-components',
    title: 'Mastering Server Components',
    excerpt: 'Learn how to keep your client bundle size near zero.',
    content: 'Full content for mastering server components...',
    date: '2026-02-01',
  },
];

export async function getAllPosts(): Promise<BlogPost[]> {
  // Simulate DB latency
  await new Promise((resolve) => setTimeout(resolve, 100));
  return posts;
}

export async function getPostBySlug(slug: string): Promise<BlogPost | undefined> {
  console.log('Fetching post by slug:', slug);
  await new Promise((resolve) => setTimeout(resolve, 100));
  return posts.find((p) => p.slug === slug);
}