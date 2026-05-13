import { NextResponse } from "next/server"; // Sends JSON response from API
import { writeFile, mkdir } from "fs/promises"; // Used to create folder and save uploaded image
import path from "path"; // Used to create safe file paths
import { getCurrentUser } from "@/lib/auth"; // Gets logged-in user from token cookie

export const runtime = "nodejs"; // Allows this API route to use Node.js file system

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser(); // Checks who is logged in

    if (!user || user.role !== "author") {
      return NextResponse.json(
        { message: "Only authors can upload images" }, // Blocks readers from uploading
        { status: 403 }
      );
    }

    const formData = await req.formData(); // Reads uploaded form data

    const file = formData.get("file") as File | null; // Gets uploaded file from form data

    if (!file) {
      return NextResponse.json(
        { message: "No file uploaded" }, // Error if no file was selected
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { message: "Only image files are allowed" }, // Blocks non-image files
        { status: 400 }
      );
    }

    const maxSize = 5 * 1024 * 1024; // Maximum file size is 5MB

    if (file.size > maxSize) {
      return NextResponse.json(
        { message: "Image must be less than 5MB" }, // Blocks very large images
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer(); // Converts image file into binary data

    const buffer = Buffer.from(bytes); // Converts binary data into Node.js buffer

    const uploadDir = path.join(process.cwd(), "public", "uploads"); // Creates path to public/uploads folder

    await mkdir(uploadDir, { recursive: true }); // Creates uploads folder if it does not exist

    const fileExtension = file.name.split(".").pop() || "jpg"; // Gets file extension like jpg/png

    const fileName = `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}.${fileExtension}`; // Creates unique image file name

    const filePath = path.join(uploadDir, fileName); // Creates full path where image will be saved

    await writeFile(filePath, buffer); // Saves image inside public/uploads

    const imageUrl = `/uploads/${fileName}`; // URL that browser can use to display image

    return NextResponse.json({
      message: "Image uploaded successfully", // Success message
      url: imageUrl, // Sends image URL to frontend
    });
  } catch (error: any) {
    console.log("UPLOAD IMAGE ERROR:", error); // Shows real error in terminal

    return NextResponse.json(
      {
        message: "Image upload failed",
        error: error.message,
      },
      { status: 500 }
    );
  }
}