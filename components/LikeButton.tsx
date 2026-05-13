"use client";

import { useEffect, useState } from "react";

type Props = {
  postId: string;
};

export default function LikeButton({ postId }: Props) {
  const [count, setCount] = useState(0);
  const [liked, setLiked] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    async function fetchLikes() {
      try {
        setLoading(true);

        const res = await fetch(`/api/likes?postId=${postId}`, {
          cache: "no-store",
        });

        const data = await res.json();

        if (!res.ok) {
          setMessage(data.message || "Failed to load likes");
          return;
        }

        setCount(data.count || 0);
        setLiked(data.liked || false);
        setMessage("");
      } catch (error) {
        console.error(error);
        setMessage("Something went wrong while loading likes");
      } finally {
        setLoading(false);
      }
    }

    if (postId) {
      fetchLikes();
    }
  }, [postId]);

  async function toggleLike() {
    try {
      setUpdating(true);

      const res = await fetch("/api/likes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          postId,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "Please login to like this post");
        return;
      }

      setLiked(data.liked);
      setCount(data.count);
      setMessage("");
    } catch (error) {
      console.error(error);
      setMessage("Something went wrong while updating like");
    } finally {
      setUpdating(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={toggleLike}
          disabled={loading || updating}
          className={`rounded-lg px-5 py-3 font-medium text-white transition disabled:opacity-60 ${
            liked
              ? "bg-red-500 hover:bg-red-600"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {updating ? "Updating..." : liked ? "Unlike" : "Like"}
        </button>

        <span className="rounded-full bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700">
          {loading ? "Loading likes..." : `${count} ${count === 1 ? "Like" : "Likes"}`}
        </span>
      </div>

      {message && (
        <p className="mt-3 rounded-lg bg-yellow-50 p-3 text-sm text-yellow-700">
          {message}
        </p>
      )}
    </div>
  );
}