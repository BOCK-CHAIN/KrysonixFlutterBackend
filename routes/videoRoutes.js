import express from "express";
import multer from "multer";
import multerS3 from "multer-s3";
import { S3Client } from "@aws-sdk/client-s3";
import {
  uploadVideo,
  getVideos,
  getUserVideos,
  likeVideo,
  dislikeVideo,
  addComment,
  getComments,
  getUserVideoStatus,
  deleteVideo,
  updateVideo,
} from "../controllers/videoController.js";

const router = express.Router();

// S3 v3 Client
const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

// MULTER-S3 storage
const upload = multer({
  storage: multerS3({
    s3: s3,
    bucket: process.env.AWS_S3_BUCKET,
    acl: "public-read",
    contentType: multerS3.AUTO_CONTENT_TYPE,

    key: function (req, file, cb) {
      const folder = file.fieldname === "video" ? "videos" : "thumbnails";
      cb(null, `${folder}/${Date.now()}-${file.originalname}`);
    },
  }),
});

// ---------- ROUTES ----------
router.post(
  "/upload",
  upload.fields([
    { name: "video", maxCount: 1 },
    { name: "thumbnail", maxCount: 1 },
  ]),
  uploadVideo
);

router.get("/user/:hexId", getUserVideos);
router.get("/", getVideos);

router.post("/:videoId/like", likeVideo);
router.post("/:videoId/dislike", dislikeVideo);
router.get("/:videoId/status/:hexId", getUserVideoStatus);

router.post("/:videoId/comments", addComment);
router.get("/:videoId/comments", getComments);

router.put("/:videoId", updateVideo);
router.delete("/:videoId", deleteVideo);

export default router;
