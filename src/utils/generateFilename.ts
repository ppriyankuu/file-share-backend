import { randomUUID } from "crypto";
import { extname } from "path"

export const generateFilename = (originalName: string): string => {
    const ext = extname(originalName);
    return `${randomUUID()}${ext}`;
}