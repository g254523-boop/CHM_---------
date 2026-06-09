import fs from "fs";
import express from "express";
import cors from "cors";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const archiver = require("archiver");
const app = express();

app.use(cors());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.get("/", (req, res) => {
  res.send("CHM 서버 정상 동작");
});
app.get("/download/:filename", (req, res) => {
  const filePath = path.join(__dirname, "uploads", req.params.filename);
  const downloadName = req.query.name || req.params.filename;

  res.download(filePath, downloadName);
});
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "uploads"));
  },
  filename: (req, file, cb) => {
const ext = path.extname(file.originalname);
cb(null, Date.now() + ext);
  },
});

const upload = multer({ storage });

app.post("/upload", upload.single("file"), (req, res) => {
const originalName = Buffer.from(req.file.originalname, "latin1").toString("utf8");

res.json({
  success: true,
  filename: req.file.filename,
  originalName: originalName,
});
});

app.listen(5000, () => {
  console.log("서버 실행중 : http://localhost:5000");
});