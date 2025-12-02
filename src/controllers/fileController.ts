import { Request, Response } from 'express';
import { validateFile } from '../utils/fileValidation';
import { generateUploadUrl, finalizeUpload, getDownloadUrl } from '../services/fileService';

export const getUploadURL = async (req: Request, res: Response) => {
    const { fileName, contentType } = req.body;
    const ip = req.ip || req.socket.remoteAddress || '0.0.0.0';

    if (!fileName || !contentType)
        return res.status(404).json({ error: 'fileName and contentType required' });

    const validation = validateFile(contentType, 0, fileName);
    if (!validation.valid) {
        return res.status(400).json({ error: validation.error });
    }

    try {
        const { uploadUrl, key, expiresAt } = await generateUploadUrl(fileName, contentType, ip);

        return res.json({ uploadUrl, key, expiresAt });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: 'Failed to prepare upload' });
    }
};

export const finaliseUpload = async (req: Request, res: Response) => {
    const { key, size } = req.body;
    if (!key || size == null) {
        return res.status(400).json({ error: 'key and size required' });
    }

    if (size > 10 * 1024 * 1024) {
        return res.status(400).json({ error: 'File too large' });
    }

    try {
        await finalizeUpload(key, size);
        return res.status(200).json({ message: 'Upload finalized' });
    } catch (err) {
        return res.status(500).json({ error: 'Finalization failed' });
    }
};

export const getDownloadURL = async (req: Request, res: Response) => {
    const { key } = req.params;
    try {
        const url = await getDownloadUrl(key);
        return res.json({ downloadURL: url });
    } catch (err: any) {
        return res.status(404).json({ error: err.message || 'File not available' });
    }
};