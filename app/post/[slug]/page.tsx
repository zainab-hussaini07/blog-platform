"use client";

import LikeButton from "@/components/LikeButton";
import CommentBox from "@/components/CommentBox";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

type Post = {
  _id: string;
  title: string;
  slug: string;
  content: string;
  coverImage: string;
  tags: string[];
  createdAt: string;
  author: {
    name: string;
    email: string;
  };
};

export default function SinglePostPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [post, setPost] = useState<Post | null>(null);
  const [message, setMessage] = useState("Loading post...");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPost() {
      try {
        setLoading(true);
        setMessage("Loading post...");

        const res = await fetch(`/api/posts/slug/${slug}`, {
          cache: "no-store",
        });

        const data = await res.json();

        if (!res.ok) {
          setMessage(data.message || "Failed to load post");
          return;
        }

        setPost(data);
        setMessage("");
      } catch (error) {
        console.error(error);
        setMessage("Something went wrong while loading the post.");
      } finally {
        setLoading(false);
      }
    }

    if (slug) {
      fetchPost();
    }
  }, [slug]);

  if (loading || message) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-10">
        <div className="rounded-2xl border bg-white p-8 text-center shadow-sm">
          <p className="text-gray-600">{message}</p>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-10">
        <div className="rounded-2xl border bg-white p-8 text-center shadow-sm">
          <h2 className="text-xl font-semibold">Post not found</h2>

          <Link
            href="/"
            className="mt-4 inline-block font-medium text-blue-600 hover:text-blue-800"
          >
            Back to posts
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <Link
        href="/"
        className="mb-6 inline-flex font-medium text-blue-600 hover:text-blue-800"
      >
        ← Back to posts
      </Link>

      <article className="overflow-hidden rounded-2xl border bg-white shadow-sm">
        {post.coverImage ? (
          <img
            src={post.coverImage}
            alt={post.title}
            className="h-[380px] w-full object-cover"
          />
        ) : (
          <div className="flex h-[280px] w-full items-center justify-center bg-gray-100 text-gray-500">
            No Cover Image
          </div>
        )}

        <div className="p-8">
          <div className="mb-4 text-sm text-gray-500">
            By {post.author?.name || "Unknown"} •{" "}
            {new Date(post.createdAt).toLocaleDateString()}
          </div>

          <h1 className="mb-5 text-4xl font-bold leading-tight text-gray-900">
            {post.title}
          </h1>

          {post.tags?.length > 0 && (
            <div className="mb-8 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div
            className="blog-content text-gray-700"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          <div className="mt-8 border-t pt-6">
            <LikeButton postId={post._id} />
          </div>
        </div>
      </article>

      <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-2xl font-bold text-gray-900">Comments</h2>
      <CommentBox postId={post._id} />
      </section>
    </main>
  );
}