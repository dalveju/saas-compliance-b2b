import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../../auth";
import fs from "fs";
import path from "path";
import crypto from "crypto";

const STORAGE_DIR = path.join(process.cwd(), "storage");

export async function POST(request: NextRequest) {
  // 1. Authenticate user
  const session = await auth();
  if (!session?.user) {
    return new NextResponse("Unauthorized.", { status: 401 });
  }

  // 2. Authorize - Only GESTOR can upload policies
  if (session.user.role !== "GESTOR" && session.user.role !== "SUPER_ADMIN") {
    return new NextResponse("Forbidden.", { status: 403 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return new NextResponse("No file uploaded.", { status: 400 });
    }

    // 3. Generate a secure, unique filename
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    
    const fileExtension = path.extname(file.name) || '.pdf';
    const uniqueFilename = `${crypto.randomUUID()}${fileExtension}`;
    const filePath = path.join(STORAGE_DIR, uniqueFilename);

    // 4. Save to local storage (Simulating S3)
    fs.writeFileSync(filePath, buffer);

    return NextResponse.json({ 
      success: true, 
      fileUrl: uniqueFilename, // Storing only the filename (or relative URL) in DB
      message: "File uploaded successfully."
    });
  } catch (error) {
    console.error("Upload error:", error);
    return new NextResponse("Internal Server Error.", { status: 500 });
  }
}
