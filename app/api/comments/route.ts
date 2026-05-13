import { NextResponse } from "next/server"; // Used to send JSON responses from API routes
import { connectDB } from "@/lib/db"; // Connects the app with MongoDB
import Comment from "@/models/Comment"; // Imports Comment database model
import "@/models/User"; // Registers User model so populate("user") works
import { getCurrentUser } from "@/lib/auth"; // Gets logged-in user from token cookie

export async function GET(req: Request) {
  try {
    await connectDB(); // Connect to MongoDB before reading comments

    const { searchParams } = new URL(req.url); // Gets query parameters from URL

    const postId = searchParams.get("postId"); // Gets postId from URL

    if (!postId) {
      return NextResponse.json(
        { message: "Post ID is required" }, // Error if postId is missing
        { status: 400 }
      );
    }

    const comments = await Comment.find({ post: postId }) // Finds comments of selected post
      .populate("user", "name email") // Shows user name and email instead of only user ID
      .sort({ createdAt: -1 }); // Shows newest comments first

    return NextResponse.json(comments); // Sends comments to frontend
  } catch (error: any) {
    console.log("GET COMMENTS ERROR:", error); // Shows real error in terminal

    return NextResponse.json(
      {
        message: "Failed to fetch comments",
        error: error.message,
      },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    await connectDB(); // Connect to MongoDB before saving comment

    const user = await getCurrentUser(); // Gets logged-in user

    if (!user) {
      return NextResponse.json(
        { message: "Login required to comment" }, // Only logged-in users can comment
        { status: 401 }
      );
    }

    const { postId, text } = await req.json(); // Gets postId and comment text from frontend

    if (!postId || !text) {
      return NextResponse.json(
        { message: "Post ID and comment text are required" }, // Validation message
        { status: 400 }
      );
    }

    const comment = await Comment.create({
      post: postId, // Saves which post this comment belongs to
      user: user.id, // Saves logged-in user as commenter
      text, // Saves comment text
    });

    const populatedComment = await comment.populate("user", "name email"); // Adds user name/email in response

    return NextResponse.json(populatedComment, { status: 201 }); // Sends saved comment to frontend
  } catch (error: any) {
    console.log("CREATE COMMENT ERROR:", error); // Shows real error in terminal

    return NextResponse.json(
      {
        message: "Failed to create comment",
        error: error.message,
      },
      { status: 500 }
    );
  }
}