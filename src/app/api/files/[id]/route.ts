import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../../auth";
import fs from "fs";
import path from "path";

// Define the secure storage directory outside of the public folder
const STORAGE_DIR = path.join(process.cwd(), "storage");

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  // 1. Authenticate user
  const session = await auth();
  if (!session?.user) {
    return new NextResponse("Unauthorized. Please log in.", { status: 401 });
  }

  // TODO: Add Authorization logic here (Check if user has role/department access to this file)

  const filename = params.id;
  const filePath = path.join(STORAGE_DIR, filename);

  // 2. Prevent directory traversal attacks
  if (!filePath.startsWith(STORAGE_DIR)) {
    return new NextResponse("Invalid file path.", { status: 400 });
  }

  // 3. Check if file exists
  if (!fs.existsSync(filePath)) {
    return new NextResponse("File not found.", { status: 404 });
  }

  // 4. Read and serve the file
  try {
    const fileBuffer = fs.readFileSync(filePath);
    
    // Determine content type (Assuming PDF for policies)
    const contentType = filename.endsWith(".pdf") ? "application/pdf" : "application/octet-stream";

    return new NextResponse(fileBuffer, {
      headers: {
        "Content-Type": contentType,
        // Optional: force inline display instead of download for Zero Friction reading
        "Content-Disposition": `inline; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error("Error serving file:", error);
    return new NextResponse("Internal Server Error.", { status: 500 });
  }
}
