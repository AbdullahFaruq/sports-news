import express from "express";
import multer from "multer";
import ImageKit from "imagekit";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post("/", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file provided" });
    }

    const imagekit = new ImageKit({
      urlEndpoint: process.env.IK_URL_ENDPOINT,
      publicKey: process.env.IK_PUBLIC_KEY,
      privateKey: process.env.IK_PRIVATE_KEY,
    });

    const fileBuffer = req.file.buffer;
    const fileBase64 = fileBuffer.toString("base64");
    const dataUri = `data:${req.file.mimetype};base64,${fileBase64}`;

    const uploadRes = await imagekit.upload({
      file: dataUri,
      fileName: req.file.originalname,
    });

    // uploadRes contains url and filePath
    res.status(200).json({ filePath: uploadRes.filePath, url: uploadRes.url });
  } catch (error) {
    console.error("Server upload error:", error);
    res.status(500).json({ error: "Server upload failed", details: error.message });
  }
});

export default router;
