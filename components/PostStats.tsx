"use client"; // This component uses React hooks, so it must run on client side

import { useEffect, useState } from "react"; // Imports hooks for loading and storing counts

type Props = {
  postId: string; // Receives current post ID from homepage card
};

export default function PostStats({ postId }: Props) {
  const [likes, setLikes] = useState(0); // Stores total likes count
  const [comments, setComments] = useState(0); // Stores total comments count

  async function fetchStats() {
    const likesRes = await fetch(`/api/likes?postId=${postId}`); // Gets likes data for this post
    const likesData = await likesRes.json(); // Converts likes response into JSON

    if (likesRes.ok) {
      setLikes(likesData.count); // Saves likes count
    }

    const commentsRes = await fetch(`/api/comments?postId=${postId}`); // Gets comments for this post
    const commentsData = await commentsRes.json(); // Converts comments response into JSON

    if (commentsRes.ok) {
      setComments(commentsData.length); // Saves number of comments
    }
  }

  useEffect(() => {
    fetchStats(); // Loads like and comment count when component opens
  }, [postId]);

  return (
    <div className="mb-4 flex gap-4 text-sm text-gray-500">
      <span>❤️ {likes} likes</span>
      <span>💬 {comments} comments</span>
    </div>
  );
}