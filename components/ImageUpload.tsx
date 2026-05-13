"use client"; // This component uses React state, so it must be client-side

import { ChangeEvent, useState } from "react"; // Imports type and state hook

type Props = {
  value: string; // Current image URL
  onChange: (url: string) => void; // Function to send uploaded image URL back to parent page
};

export default function ImageUpload({ value, onChange }: Props) {
  const [message, setMessage] = useState(""); // Shows upload status or error
  const [uploading, setUploading] = useState(false); // Tracks upload loading state

  async function handleImageChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; // Gets selected image file

    if (!file) return; // Stops if no file selected

    setUploading(true); // Starts loading state
    setMessage("Uploading image..."); // Shows uploading message

    const formData = new FormData(); // Creates form data object for file upload

    formData.append("file", file); // Adds selected image to form data

    const res = await fetch("/api/upload", {
      method: "POST", // Sends image to upload API
      body: formData, // Sends image file
    });

    const data = await res.json(); // Reads API response

    if (!res.ok) {
      setMessage(data.message || "Upload failed"); // Shows error message
      setUploading(false); // Stops loading
      return;
    }

    onChange(data.url); // Sends uploaded image URL to post form

    setMessage("Image uploaded successfully"); // Shows success message
    setUploading(false); // Stops loading
  }

  return (
    <div className="space-y-3">
      <input
        type="file"
        accept="image/*"
        onChange={handleImageChange}
        className="w-full rounded-md border px-3 py-2"
      />

      {message && (
        <p className="rounded-md bg-gray-100 p-2 text-sm">
          {message}
        </p>
      )}

      {uploading && (
        <p className="text-sm text-gray-500">Please wait...</p>
      )}

      {value && (
        <div>
          <p className="mb-2 text-sm text-gray-600">Preview:</p>

          <img
            src={value}
            alt="Uploaded preview"
            className="h-48 w-full rounded-md object-cover"
          />

          <p className="mt-2 text-sm text-gray-500">{value}</p>
        </div>
      )}
    </div>
  );
}