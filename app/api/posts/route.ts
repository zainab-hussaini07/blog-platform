import { NextResponse } from "next/server"; // Sends JSON response from API
import slugify from "slugify"; // Converts blog title into URL-friendly slug
import { connectDB } from "@/lib/db"; // Connects app to MongoDB
import Post from "@/models/Post"; // Imports Post model
import "@/models/User"; // Registers User model for populate("author")
import { getCurrentUser } from "@/lib/auth"; // Gets logged-in user from token cookie

export async function GET(req: Request) {
  try {
    await connectDB(); // Connect to MongoDB

    const { searchParams } = new URL(req.url); // Reads search parameters from URL

    const search = searchParams.get("search"); // Gets search keyword
    const mine = searchParams.get("mine"); // Checks if request is for dashboard posts

    const user = await getCurrentUser(); // Gets current logged-in user if available

    const query: any = {}; // Creates MongoDB query object

    if (mine === "true") {
      // Used for dashboard: /api/posts?mine=true
      if (!user) {
        return NextResponse.json(
          { message: "Login required" },
          { status: 401 }
        );
      }

      query.author = user.id; // Shows only logged-in author's posts
    } else {
      query.status = "published"; // Homepage shows only published posts
    }

    if (search) {
      // Used for homepage search
      query.$or = [
        { title: { $regex: search, $options: "i" } }, // Search in title
        { content: { $regex: search, $options: "i" } }, // Search in content
        { tags: { $regex: search, $options: "i" } }, // Search in tags
      ];
    }

    const posts = await Post.find(query) // Finds posts from MongoDB
      .populate("author", "name email") // Adds author name and email
      .sort({ createdAt: -1 }); // Shows newest posts first

    return NextResponse.json(posts); // Sends posts to frontend
  } catch (error: any) {
    console.log("GET POSTS ERROR:", error); // Shows real error in terminal

    return NextResponse.json(
      {
        message: "Failed to fetch posts",
        error: error.message,
      },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    await connectDB(); // Connect to MongoDB

    const user = await getCurrentUser(); // Gets logged-in user

    if (!user || user.role !== "author") {
      return NextResponse.json(
        { message: "Only authors can create posts" },
        { status: 403 }
      );
    }

    const { title, content, coverImage, status, tags } = await req.json(); // Gets post data from frontend

    if (!title || !content) {
      return NextResponse.json(
        { message: "Title and content are required" },
        { status: 400 }
      );
    }

    const slug =
      slugify(title, { lower: true, strict: true }) + "-" + Date.now(); // Creates unique slug

    const post = await Post.create({
      title, // Saves title
      slug, // Saves slug
      content, // Saves rich text content
      coverImage: coverImage || "", // Saves image URL
      status: status || "draft", // Saves draft/published status
      tags: tags || [], // Saves tags
      author: user.id, // Saves current user as author
    });

    return NextResponse.json(post, { status: 201 }); // Sends created post
  } catch (error: any) {
    console.log("CREATE POST ERROR:", error); // Shows real error in terminal

    return NextResponse.json(
      {
        message: "Failed to create post",
        error: error.message,
      },
      { status: 500 }
    );
  }
}