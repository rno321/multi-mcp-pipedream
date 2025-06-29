export interface ProcessedFile {
  name: string;
  size: number;
  type: string;
  content?: string; // Base64 or text content
  url?: string; // If uploaded to cloud storage
}

export class FileHandler {
  // Maximum file size in bytes (10MB default)
  private maxFileSize: number = 10 * 1024 * 1024;
  
  // Allowed file types
  private allowedImageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  private allowedDocumentTypes = ['text/plain', 'application/pdf', 'text/markdown'];

  constructor(options?: { maxFileSize?: number }) {
    if (options?.maxFileSize) {
      this.maxFileSize = options.maxFileSize;
    }
  }

  async processFile(file: File): Promise<ProcessedFile> {
    // Validate file size
    if (file.size > this.maxFileSize) {
      throw new Error(`File ${file.name} exceeds maximum size of ${this.maxFileSize / 1024 / 1024}MB`);
    }

    const processedFile: ProcessedFile = {
      name: file.name,
      size: file.size,
      type: file.type,
    };

    // Process based on file type
    if (this.isImage(file)) {
      processedFile.content = await this.fileToBase64(file);
    } else if (this.isTextDocument(file)) {
      processedFile.content = await this.fileToText(file);
    } else {
      // For other file types, you might want to upload to cloud storage
      // processedFile.url = await this.uploadToStorage(file);
      throw new Error(`Unsupported file type: ${file.type}`);
    }

    return processedFile;
  }

  private isImage(file: File): boolean {
    return this.allowedImageTypes.includes(file.type);
  }

  private isTextDocument(file: File): boolean {
    return this.allowedDocumentTypes.includes(file.type) || 
           file.name.endsWith('.txt') || 
           file.name.endsWith('.md');
  }

  private async fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result as string;
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  private async fileToText(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const text = reader.result as string;
        resolve(text);
      };
      reader.onerror = reject;
      reader.readAsText(file);
    });
  }

  // Example method for uploading to cloud storage
  // private async uploadToStorage(file: File): Promise<string> {
  //   const formData = new FormData();
  //   formData.append('file', file);
  //   
  //   const response = await fetch('/api/upload', {
  //     method: 'POST',
  //     body: formData,
  //   });
  //   
  //   const { url } = await response.json();
  //   return url;
  // }

  // Format file information for AI context
  formatFileContext(files: ProcessedFile[]): string {
    if (files.length === 0) return '';

    let context = '\n\n--- Attached Files ---\n';
    
    for (const file of files) {
      context += `\nFile: ${file.name} (${(file.size / 1024).toFixed(1)}KB)\n`;
      
      if (file.type.startsWith('image/') && file.content) {
        context += `[Image data in base64 format]\n`;
      } else if (file.type.startsWith('text/') && file.content) {
        context += `Content:\n${file.content}\n`;
      } else if (file.url) {
        context += `URL: ${file.url}\n`;
      }
    }

    return context;
  }

  // Check if the AI model supports vision (for image inputs)
  supportsVision(model: string): boolean {
    const visionModels = [
      'gpt-4-vision-preview',
      'gpt-4-turbo',
      'gpt-4-turbo-preview',
      'claude-3-opus',
      'claude-3-sonnet',
      'claude-3-haiku',
    ];
    
    return visionModels.some(vm => model.includes(vm));
  }
} 