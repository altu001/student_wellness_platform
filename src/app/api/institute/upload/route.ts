import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;
    const type = formData.get("type") as string;

    if (!file) {
      return NextResponse.json({ success: false, error: "No file uploaded" }, { status: 400 });
    }

    const text = await file.text();
    // A simple mock parser just to count lines, 
    // assuming first line is header.
    const lines = text.split("\n").filter(line => line.trim().length > 0);
    const processedRows = lines.length > 0 ? lines.length - 1 : 0;

    // In a real application, you would parse the CSV and insert into the Prisma DB here.
    // For now, we mock the ingestion success.
    console.log(`Processed ${processedRows} rows for type: ${type}`);

    return NextResponse.json({ success: true, processedRows });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ success: false, error: "Upload failed" }, { status: 500 });
  }
}
