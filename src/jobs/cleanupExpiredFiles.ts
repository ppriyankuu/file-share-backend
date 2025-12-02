import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import db from "../config/dbClient";
import { s3Client } from "../config/s3client";
import { BUCKET_NAME } from "../services/fileService";

export const cleanupExpiredFiles = async () => {
    console.log('[Cleanup] Starting expired file cleanup...');

    const result = await db.query(
        `SELECT key FROM files
     WHERE (expires_at < NOW() OR deleted_at IS NOT NULL)
       AND key IS NOT NULL`
    );

    if (result.rows.length === 0) {
        console.log('[Cleanup] No files to clean up.');
        return;
    }

    const keys = result.rows.map(row => row.key);

    for (const key of keys) {
        try {
            await s3Client.send(new DeleteObjectCommand({ Bucket: BUCKET_NAME, Key: key }));
        } catch (error) {
            console.error(`[Cleanup] Failed to delete S3 object ${key}:`, error);
        }
    }

    await db.query(
        `DELETE FROM files WHERE expires_at < NOW() OR deleted_at IS NOT NULL`
    );

    console.log(`[Cleanup] Removed ${keys.length} files`);
}