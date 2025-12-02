import express from 'express'
import fileRouter from './router/fileRouter'
import { cleanupExpiredFiles } from './jobs/cleanupExpiredFiles';

const app = express();

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/api/files', fileRouter);


app.listen(8080, () => {
    console.log(`running on http://localhost:8080`);
})
setInterval(cleanupExpiredFiles, 60 * 60 * 1000); // every hour