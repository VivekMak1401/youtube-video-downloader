const express = require("express");
const cors = require("cors");
const { exec } = require("child_process");
const { error } = require("console");
const { stderr } = require("process");
const path = require('path');
const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Middleware for logging requests
app.use((req, res, next) => {
  console.log(
    `\n[${new Date().toLocaleString()}]  Running Endpoint: [${req.method}] ${
      req.url
    }`
  );
  next();
});

// Root endpoint for testing
app.get("/", (req, res) => {
  console.log(`Root endpoint hit.`);
  res.send("YouTube Video Downloader API");
});

// Serve frontend build
app.use(express.static(path.join(__dirname, '../yt-downloader-frontend/build')));

// Serve index.html on all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../yt-downloader-frontend/build', 'index.html'));
});

// Endpoint to handle video download requests
app.post("/download", (req, res) => {
  const { url, format, captions } = req.body;

  if (!url || !format) {
    console.warn(`Missing URL or videoFormatId in request!!`);
    return res
      .status(400)
      .json({ error: `URL and videoFormatId are required.` });
  }

  let command = `yt-dlp -f "${format}+bestaudio[ext=m4a]" --merge-output-format mp4 ${
    captions ? "--write-auto-sub --sub-lang en --sub-format srt" : ""
  } -o "%(title)s.%(ext)s" "${url}"`;

  console.log("Running URL/Link:", command);

  exec(command, (err, stdout, stderr) => {
    if (err) {
      console.error(`Exec Error:`, err);
      console.error(`Download Error: ${stderr}`);
      return res
        .status(500)
        .json({ error: "Failed to download video.", stderr });
    }
    console.info(`Video downloaded successfully!`);
    return res
      .status(200)
      .json({ message: "download successfully.", stdout });
  });
});

// Endpoint to fetch available formats for a given URL
app.post("/formats", (req, res) => {
  const { url } = req.body;

  if (!url) {
    console.warn(`Format fetch request missing URL.`);
    return res.status(400).json({ error: "URL is required." });
  }

  const command = `yt-dlp -F "${url}" --no-warnings`;

  console.log(`Fetching format for:`, url);

  exec(command, (err, stdout, stderr) => {
    if (err) {
      console.error("Format fetch error:", stderr);
      return res.status(500).json({ error: "Failed to fetch formats." });
    }

    const lines = stdout.split("\n").filter((line) => /^\d/.test(line));
    const formats = [];

    for (const line of lines) {
      const parts = line.trim().split(/\s+/);
      const format_id = parts[0];
      const ext = parts[1];

      let resolutionRaw = parts[2];
      let resolution = "Unknown";
      if (/^\d+x\d+/.test(resolutionRaw)) {
        const height = resolutionRaw.split("x")[1];
        resolution = `${height}p`;
      } else if (/audio/i.test(line)) {
        resolution = `Audio`;
      }

      const is_audio = line.toLowerCase().includes("audio only");
      const has_video = !is_audio;
      const has_audio = !line.toLowerCase().includes("video only");
      const filesize = line.match(/~?(\d+(\.\d+)?[A-Z]i?B)/i)?.[0] || "N/A";

      formats.push({
        format_id,
        resolution,
        ext,
        audio: has_audio,
        video: has_video,
        size: filesize,
      });
    }

    // Sort by resolution
    const sortedFormats = formats.sort((a, b) => {
      const resA = parseInt(a.resolution) || 0;
      const resB = parseInt(b.resolution) || 0;
      return resB - resA;
    });

    // Label high & low quality
    if (sortedFormats.length > 0) {
      sortedFormats[0].quality = "High";
      sortedFormats[sortedFormats.length - 1].quality = "Low";
    }

    console.log(`${sortedFormats.length} format found and sent to client.`);
    // return res.json({ formats: sortedFormats });

    // new code for separation of formats
    const videoFormats = sortedFormats.filter(
      (f) => f.video && f.resolution !== "Audio"
    );
    const audioFormats = sortedFormats.filter((f) => !f.video && f.audio);

    console.info(
      `${videoFormats.length} video formats & ${audioFormats.length} audio formats found.`
    );

    return res.json({
      videoFormats,
      audioFormats,
    });
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
