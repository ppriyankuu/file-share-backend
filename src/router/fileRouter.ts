import { Router } from "express";
import { getDownloadURL, getUploadURL } from "../controllers/fileController";

const router = Router();

router
    .post('/upload', getUploadURL)
    .get('/download/:key', getDownloadURL);

export default router;