import { Request } from "express";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED_MIME_TYPES = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'application/pdf',
    'text/plain',
    'application/zip',
]

const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.pdf', '.txt', '.zip'];

export const validateFile = (
    mimeType: string,
    size: number,
    originalName: string,
): { valid: boolean; error?: string } => {
    if (size > MAX_FILE_SIZE) {
        return { valid: false, error: 'file too large (max 10mb)' };
    }

    if (!ALLOWED_MIME_TYPES.includes(mimeType)) {
        return { valid: false, error: 'Unsupported file type' };
    }

    const ext = originalName.substring(originalName.lastIndexOf('.')).toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
        return { valid: false, error: 'Unsupported file extension' };
    }

    return { valid: true };
};