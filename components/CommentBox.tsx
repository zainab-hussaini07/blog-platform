"use client";

import { useEffect, useState } from "react";

type Comment = {
  _id: string;
  text: string;
  createdAt: string;
  user: {
    name: string;
    email: string;
  };
};

type Props = {
  postId: string;
};

export default function CommentBox({ postId }: Props) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [text, setText] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function fetchComments() {
      try {
        setLoading(true);

        const res = await fetch(`/api/comments?postId=${postId}`, {
          cache: "no-store",
        });

        const data = await res.json();

        if (!res.ok) {
          setMessage(data.message || "Failed to load comments");
          return;
        }

        if (Array.isArray(data)) {
          setComments(data);
        } else {
          setComments([]);
        }
      } catch (error) {
        console.error(error);
        setMessage("Something went wrong while loading comments");
      } finally {
        setLoading(false);
      }
    }

    if (postId) {
      fetchComments();
    }
  }, [postId]);

  async function handleSubmit(e: { preventDefault: () => void }) {
    e.preventDefault();

    if (!text.trim()) {
      setMessage("Please write a comment");
      return;
    }

    try {
      setSubmitting(true);
      setMessage("Adding comment...");

      const res = await fetch("/api/comments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          postId,
          text,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "Please login to add a comment");
        return;
      }

      setText("");
      setMessage("");
      setComments((prevComments) => [data, ...prevComments]);
    } catch (error) {
      console.error(error);
      setMessage("Something went wrong while adding comment");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      {message && (
        <p className="mb-5 rounded-lg bg-yellow-50 p-3 text-sm text-yellow-700">
          {message}
        </p>
      )}

      <form onSubmit={handleSubmit} className="mb-8 space-y-3">
        <textarea
          className="w-full rounded-lg border px-4 py-3 outline-none focus:border-blue-500"
          rows={4}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write your comment..."
        />

        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {submitting ? "Adding..." : "Add Comment"}
        </button>
      </form>

      {loading ? (
        <p className="text-gray-600">Loading comments...</p>
      ) : comments.length === 0 ? (
      <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-6 text-center">
        <p className="text-gray-500">No comments yet. Be the first to comment.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <div
              key={comment._id}
              className="rounded-xl border bg-gray-50 p-4"
            >
              <div className="mb-2 flex items-center justify-between gap-3">
                <p className="font-medium text-gray-900">
                  {comment.user?.name || "Unknown User"}
                </p>

                <p className="text-sm text-gray-500">
                  {new Date(comment.createdAt).toLocaleDateString()}
                </p>
              </div>

              <p className="leading-6 text-gray-700">{comment.text}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}