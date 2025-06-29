import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const files = formData.getAll('files') as File[];
    
    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: 'No files uploaded' },
        { status: 400 }
      );
    }

    const fileInfos = await Promise.all(
      files.map(async (file) => {
        const buffer = Buffer.from(await file.arrayBuffer());
        const text = await extractTextFromFile(file, buffer);
        
        return {
          name: file.name,
          type: file.type,
          size: file.size,
          text: text,
        };
      })
    );

    return NextResponse.json({ files: fileInfos });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Failed to process files' },
      { status: 500 }
    );
  }
}

async function extractTextFromFile(file: File, buffer: Buffer): Promise<string> {
  const fileType = file.type;
  
  // For text files, directly convert to string
  if (fileType.startsWith('text/') || 
      file.name.endsWith('.txt') || 
      file.name.endsWith('.md') ||
      file.name.endsWith('.json') ||
      file.name.endsWith('.csv')) {
    return buffer.toString('utf-8');
  }
  
  // For other file types, return a placeholder
  // In a real implementation, you would use libraries like:
  // - pdf-parse for PDFs
  // - xlsx for Excel files
  // - mammoth for Word documents
  // - sharp or jimp for image analysis
  
  return `[File content: ${file.name} (${file.type})]`;
} 