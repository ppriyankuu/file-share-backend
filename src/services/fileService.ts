import { s3Client } from '../config/s3client';
import db from '../config/dbClient';
import { generateFilename } from '../utils/generateFilename';

export const BUCKET_NAME = process.env.S3_BUCKET_NAME!;
const FILE_TTL_DAYS = 7;

export const generateUploadUrl = async (
    originalName: string,
    mimeType: string,
    uploaderIp: string
) => {
    const key = `uploads/${generateFilename(originalName)}`;
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + FILE_TTL_DAYS);

    // Reserve file record (soft state — file not uploaded yet)
    const result = await db.query(`
        INSERT INTO files (key, original_name, mime_type, size, uploader_ip, expires_at)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id, key, expires_at`,
        [key, originalName, mimeType, 0, uploaderIp, expiresAt]
    );

    const { key: storedKey } = result.rows[0];

    // presigned PUT URL
    const { PutObjectCommand } = await import('@aws-sdk/client-s3');
    const { getSignedUrl } = await import('@aws-sdk/s3-request-presigner');
    const command = new PutObjectCommand({
        Bucket: BUCKET_NAME,
        Key: storedKey,
        ContentType: mimeType,
    });
    const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 });

    return { uploadUrl, key: storedKey, expiresAt };
};

export const finalizeUpload = async (key: string, size: number) => {
    // Update real size after upload
    await db.query(
        `UPDATE files SET size = $1 WHERE key = $2 AND deleted_at IS NULL`,
        [size, key]
    );
};

export const getDownloadUrl = async (key: string) => {
    const result = await db.query(
        `SELECT key, mime_type FROM files WHERE key = $1 AND deleted_at IS NULL AND expires_at > NOW()`,
        [key]
    );

    if (result.rows.length === 0) {
        throw new Error('File not found or expired');
    }

    const { GetObjectCommand } = await import('@aws-sdk/client-s3');
    const { getSignedUrl } = await import('@aws-sdk/s3-request-presigner');
    const command = new GetObjectCommand({ Bucket: BUCKET_NAME, Key: key });
    const url = await getSignedUrl(s3Client, command, { expiresIn: 3600 }); // 1 hour
    return url;
};

export const deleteFile = async (key: string) => {
    await db.query(`UPDATE files SET deleted_at = NOW() WHERE key = $1`, [key]);
};