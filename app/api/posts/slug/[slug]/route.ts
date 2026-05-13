import { NextResponse } from "next/server"; // Sends JSON response
import { connectDB } from "@/lib/db"; // Connects to MongoDB
import Post from "@/models/Post"; // Imports Post model
import "@/models/User"; // Registers User model for populate("author")

export async function GET(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    await connectDB(); // Connects to MongoDB

    const { slug } = await context.params; // Gets slug from URL

    const post = await Post.findOne({
      slug, // Finds post by slug
      status: "published", // Only published posts are public
    }).populate("author", "name email"); // Adds author info

    if (!post) {
      return NextResponse.json(
        { message: "Post not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(post); // Sends single post
  } catch (error: any) {
    console.log("GET SINGLE POST ERROR:", error); // Shows real error in terminal

    return NextResponse.json(
      {
        message: "Failed to fetch post",
        error: error.message,
      },
      { status: 500 }
    );
  }
}