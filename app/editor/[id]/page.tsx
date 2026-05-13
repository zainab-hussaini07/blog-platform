"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import AuthorGuard from "@/components/AuthorGuard";
import RichTextEditor from "@/components/RichTextEditor";
import ImageUpload from "@/components/ImageUpload";

export default function EditPostPage() {
  const router = useRouter();
  const params = useParams();

  const id = params.id as string;

  const [title, setTitle] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function fetchPost() {
      try {
        setLoading(true);

        const res = await fetch(`/api/posts/${id}`, {
          cache: "no-store",
        });

        const data = await res.json();

        if (!res.ok) {
          setMessage(data.message || "Failed to load post");
          return;
        }

        setTitle(data.title || "");
        setCoverImage(data.coverImage || "");
        setContent(data.content || "");
        setTags(data.tags?.join(", ") || "");
      } catch (error) {
        console.error(error);
        setMessage("Something went wrong while loading post");
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      fetchPost();
    }
  }, [id]);

  async function handleUpdate(status: "draft" | "published") {
    if (!title.trim()) {
      setMessage("Title is required");
      return;
    }

    if (!content.trim()) {
      setMessage("Content is required");
      return;
    }

    try {
      setSaving(true);
      setMessage("Updating post...");

      const res = await fetch(`/api/posts/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          coverImage,
          content,
          status,
          tags: tags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "Failed to update post");
        return;
      }

      setMessage("Post updated successfully");
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      console.error(error);
      setMessage("Something went wrong while updating post");
    } finally {
      setSaving(false);
    }
  }

  function handleFormSubmit(e: { preventDefault: () => void }) {
    e.preventDefault();
    handleUpdate("draft");
  }

  return (
    <AuthorGuard>
      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="mb-8 rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 p-8">
          <h1 className="text-3xl font-bold text-gray-900">Edit Post</h1>

          <p className="mt-2 text-gray-600">
            Update your blog post and save it as draft or publish it.
          </p>
        </div>

        {message && (
          <p className="mb-5 rounded-lg bg-gray-100 p-3 text-sm text-gray-700">
            {message}
          </p>
        )}

        {loading ? (
          <div className="rounded-2xl border bg-white p-8 text-center shadow-sm">
            <p className="text-gray-600">Loading post...</p>
          </div>
        ) : (
          <form
            onSubmit={handleFormSubmit}
            className="rounded-2xl border bg-white p-6 shadow-sm"
          >
            <div className="space-y-6">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Title
                </label>

                <input
                  className="w-full rounded-lg border px-4 py-3 outline-none focus:border-blue-500"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter blog title"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Cover Image
                </label>

                <ImageUpload value={coverImage} onChange={setCoverImage} />

                {coverImage && (
                  <img
                    src={coverImage}
                    alt="Cover preview"
                    className="mt-4 h-56 w-full rounded-xl object-cover"
                  />
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Tags
                </label>

                <input
                  className="w-full rounded-lg border px-4 py-3 outline-none focus:border-blue-500"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="nextjs, mongodb, blog"
                />

                <p className="mt-1 text-xs text-gray-500">
                  Separate tags using commas.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Content
                </label>

                <div className="rounded-xl border">
                  <RichTextEditor value={content} onChange={setContent} />
                </div>
              </div>

              <div className="flex flex-wrap gap-3 border-t pt-5">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleUpdate("draft")}
                  className="rounded-lg bg-gray-700 px-5 py-3 font-medium text-white hover:bg-gray-800 disabled:opacity-60"
                >
                  Save as Draft
                </button>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleUpdate("published")}
                  className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  Publish
                </button>

                <button
                  type="button"
                  onClick={() => router.push("/dashboard")}
                  className="rounded-lg border px-5 py-3 font-medium text-gray-700 hover:bg-gray-100"
                >
                  Cancel
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </AuthorGuard>
  );
}