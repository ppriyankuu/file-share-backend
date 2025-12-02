# File Share Backend
A lightweight, production-ready file-sharing service. Upload files securely, share them with time-limited links, and let the system automatically clean up expired files—all without exposing your storage bucket.

### Features
- Secure file uploads/downloads via `S3 presigned URLs` (no public buckets)
- **File validation:** checks MIME type, file extension, and max size (10 MB default)
- **Automatic cleanup:** expired or deleted files are removed from `S3` and DB
- **Soft-delete + TTL:** files auto-expire in 7 days (configurable)
- **IP logging:** tracks uploader IP for audit (optional)
- Uses `pg` for Postgres, `@aws-sdk` for S3

### Folder Structure
```
src/
├── config/          # S3 and PostgreSQL clients
├── controllers/     # HTTP request handlers
├── routes/          
├── services/        # Core logic (S3 + DB)
├── utils/           # File validation and name generation
├── jobs/            # Background cleanup job
├── types/           # TS interfaces
└── index.ts         
```

### How It Works
- Client requests upload URL ➔ server reserves a file record in PostgreSQL and returns a time-limited `S3 presigned PUT` URL.
- Client uploads directly to `S3` using that URL (bypassing your server).
- Client notifies server that upload is complete ➔ server updates real file size in DB.
- To download, client requests a `presigned GET` URL ➔ server checks if file exists and isn’t expired.
- Every hour, a cleanup job deletes expired/soft-deleted files from `S3` and removes them from the database.