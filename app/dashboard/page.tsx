"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AuthorGuard from "@/components/AuthorGuard";

type Post = {
  _id: string;
  title: string;
  status: "draft" | "published";
  createdAt: string;
};

export default function DashboardPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  async function fetchMyPosts() {
    try {
      setLoading(true);

      const res = await fetch("/api/posts?mine=true", {
        cache: "no-store",
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "Failed to fetch posts");
        return;
      }

      if (Array.isArray(data)) {
        setPosts(data);
      } else {
        setPosts([]);
      }
    } catch (error) {
      console.error(error);
      setMessage("Error fetching posts");
    } finally {
      setLoading(false);
    }
  }

  async function deletePost(id: string) {
    const confirmDelete = confirm("Are you sure you want to delete this post?");

    if (!confirmDelete) return;

    const res = await fetch(`/api/posts/${id}`, {
      method: "DELETE",
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.message || "Delete failed");
      return;
    }

    fetchMyPosts();
  }

  useEffect(() => {
    fetchMyPosts();
  }, []);

  const totalPosts = posts.length;
  const publishedPosts = posts.filter((post) => post.status === "published").length;
  const draftPosts = posts.filter((post) => post.status === "draft").length;

  return (
    <AuthorGuard>
      <div className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-8 rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 p-8">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Author Dashboard
              </h1>

              <p className="mt-2 text-gray-600">
                Manage your drafts, published posts, and blog content.
              </p>
            </div>

            <Link
              href="/editor/new"
              className="rounded-lg bg-blue-600 px-5 py-3 text-center font-medium text-white hover:bg-blue-700"
            >
              Create New Post
            </Link>
          </div>
        </div>

        <div className="mb-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Total Posts</p>
            <h2 className="mt-2 text-3xl font-bold">{totalPosts}</h2>
          </div>

          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Published</p>
            <h2 className="mt-2 text-3xl font-bold text-green-600">
              {publishedPosts}
            </h2>
          </div>

          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Drafts</p>
            <h2 className="mt-2 text-3xl font-bold text-yellow-600">
              {draftPosts}
            </h2>
          </div>
        </div>

        {message && (
          <p className="mb-4 rounded-lg bg-red-100 p-3 text-sm text-red-700">
            {message}
          </p>
        )}

        {loading ? (
          <div className="rounded-2xl border bg-white p-8 text-center shadow-sm">
            <p className="text-gray-600">Loading posts...</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
            <div className="border-b px-5 py-4">
              <h2 className="text-xl font-semibold">Your Posts</h2>
            </div>

            <table className="w-full">
              <thead className="bg-gray-100 text-left">
                <tr>
                  <th className="p-4">Title</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Created</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody>
                {posts.length === 0 ? (
                  <tr>
                    <td className="p-6 text-center text-gray-500" colSpan={4}>
                      No posts found. Create your first blog post.
                    </td>
                  </tr>
                ) : (
                  posts.map((post) => (
                    <tr key={post._id} className="border-t hover:bg-gray-50">
                      <td className="p-4 font-medium text-gray-900">
                        {post.title}
                      </td>

                      <td className="p-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            post.status === "published"
                              ? "bg-green-100 text-green-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {post.status}
                        </span>
                      </td>

                      <td className="p-4 text-gray-600">
                        {new Date(post.createdAt).toLocaleDateString()}
                      </td>

                      <td className="space-x-3 p-4 text-right">
                        <Link
                          href={`/editor/${post._id}`}
                          className="font-medium text-blue-600 hover:text-blue-800"
                        >
                          Edit
                        </Link>

                        <button
                          type="button"
                          onClick={() => deletePost(post._id)}
                          className="font-medium text-red-600 hover:text-red-800"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AuthorGuard>
  );
}