"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import PostStats from "@/components/PostStats";

type Post = {
  _id: string;
  title: string;
  slug: string;
  content: string;
  coverImage: string;
  status: "draft" | "published";
  tags: string[];
  createdAt: string;
  author: {
    name: string;
    email: string;
  };
};

export default function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  async function fetchPosts(searchText = "") {
    try {
      setMessage("Loading posts...");

      const url = searchText
        ? `/api/posts?search=${encodeURIComponent(searchText)}`
        : "/api/posts";

      const res = await fetch(url, {
        cache: "no-store",
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "Failed to load posts");
        return;
      }

      setPosts(data);
      setMessage("");
    } catch (error) {
      console.error(error);
      setMessage("Something went wrong while loading posts.");
    }
  }

  useEffect(() => {
    fetchPosts();
  }, []);

  function handleSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    fetchPosts(search);
  }

  function clearSearch() {
    setSearch("");
    fetchPosts();
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="mb-10 rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-12 text-center">
        <h1 className="text-4xl font-bold text-gray-900">
          Latest Blog Posts
        </h1>

        <p className="mt-3 text-gray-600">
          Read articles, tutorials, and stories from our authors.
        </p>
      </div>

      <form
        onSubmit={handleSearch}
        className="mx-auto mb-10 flex max-w-2xl gap-3"
      >
        <input
          className="w-full rounded-lg border px-4 py-3 outline-none focus:border-blue-500"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search posts by title, content, or tags..."
        />

        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
        >
          Search
        </button>

        {search && (
          <button
            type="button"
            onClick={clearSearch}
            className="rounded-lg border px-5 py-3 font-medium text-gray-700 hover:bg-gray-100"
          >
            Clear
          </button>
        )}
      </form>

      {message && (
        <p className="mb-6 rounded-lg bg-gray-100 p-3 text-sm text-gray-700">
          {message}
        </p>
      )}

      {posts.length === 0 && !message ? (
        <div className="rounded-2xl border bg-white p-10 text-center shadow-sm">
          <h2 className="text-xl font-semibold">No posts found</h2>

          <p className="mt-2 text-gray-600">
            Published posts will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <article
              key={post._id}
              className="overflow-hidden rounded-2xl border bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              {post.coverImage ? (
                <img
                  src={post.coverImage}
                  alt={post.title}
                  className="h-48 w-full object-cover"
                />
              ) : (
                <div className="flex h-48 w-full items-center justify-center bg-gray-100 text-gray-500">
                  No Cover Image
                </div>
              )}

              <div className="p-5">
                <div className="mb-3 text-sm text-gray-500">
                  By {post.author?.name || "Unknown"} •{" "}
                  {new Date(post.createdAt).toLocaleDateString()}
                </div>

                <h2 className="mb-3 line-clamp-2 text-xl font-bold text-gray-900">
                  {post.title}
                </h2>

                <div
                  className="mb-4 line-clamp-3 text-sm leading-6 text-gray-600"
                  dangerouslySetInnerHTML={{ __html: post.content }}
                />

                {post.tags?.length > 0 && (
                  <div className="mb-4 flex flex-wrap gap-2">
                    {post.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mb-4">
                  <PostStats postId={post._id} />
                </div>

                <Link
                  href={`/post/${post.slug}`}
                  className="inline-flex font-medium text-blue-600 hover:text-blue-800"
                >
                  Read More →
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}