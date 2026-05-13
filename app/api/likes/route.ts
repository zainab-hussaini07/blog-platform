import { NextResponse } from "next/server"; // Sends JSON responses from API routes
import { connectDB } from "@/lib/db"; // Connects the app to MongoDB
import Like from "@/models/Like"; // Imports Like database model
import { getCurrentUser } from "@/lib/auth"; // Gets logged-in user from token cookie

export async function GET(req: Request) {
  try {
    await connectDB(); // Connects to MongoDB

    const { searchParams } = new URL(req.url); // Reads URL query parameters

    const postId = searchParams.get("postId"); // Gets postId from URL

    const user = await getCurrentUser(); // Gets current logged-in user if available

    if (!postId) {
      return NextResponse.json(
        { message: "Post ID is required" }, // Error if postId is missing
        { status: 400 }
      );
    }

    const count = await Like.countDocuments({ post: postId }); // Counts total likes on this post

    let liked = false; // Default value means current user has not liked

    if (user) {
      const existingLike = await Like.findOne({
        post: postId, // Finds like for this post
        user: user.id, // Finds like by current user
      });

      liked = !!existingLike; // Converts found like into true/false
    }

    return NextResponse.json({
      count, // Sends total like count
      liked, // Sends whether current user liked this post
    });
  } catch (error: any) {
    console.log("GET LIKES ERROR:", error); // Shows real error in terminal

    return NextResponse.json(
      {
        message: "Failed to fetch likes",
        error: error.message,
      },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    await connectDB(); // Connects to MongoDB

    const user = await getCurrentUser(); // Gets logged-in user

    if (!user) {
      return NextResponse.json(
        { message: "Login required to like post" }, // Only logged-in users can like
        { status: 401 }
      );
    }

    const { postId } = await req.json(); // Gets postId from frontend

    if (!postId) {
      return NextResponse.json(
        { message: "Post ID is required" }, // Error if postId is missing
        { status: 400 }
      );
    }

    const existingLike = await Like.findOne({
      post: postId, // Checks like on this post
      user: user.id, // Checks like by this user
    });

    if (existingLike) {
      await Like.findByIdAndDelete(existingLike._id); // Removes like if already liked

      const count = await Like.countDocuments({ post: postId }); // Counts updated likes

      return NextResponse.json({
        message: "Post unliked", // Sends unlike message
        liked: false, // Current user no longer liked it
        count, // Sends updated count
      });
    }

    await Like.create({
      post: postId, // Saves post ID
      user: user.id, // Saves logged-in user ID
    });

    const count = await Like.countDocuments({ post: postId }); // Counts updated likes

    return NextResponse.json({
      message: "Post liked", // Sends like message
      liked: true, // Current user liked it
      count, // Sends updated count
    });
  } catch (error: any) {
    console.log("TOGGLE LIKE ERROR:", error); // Shows real error in terminal

    return NextResponse.json(
      {
        message: "Failed to update like",
        error: error.message,
      },
      { status: 500 }
    );
  }
}