import express from "express";
import multer from "multer";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
});

/**
 * POST /api/anve/agent
 *
 * Accepts either:
 * - JSON: { text: string }
 * - multipart/form-data: audio=<Blob>, optional fields
 *
 * Proxies to Anve API using server-side key (keeps key off the client).
 */
router.post("/agent", upload.single("audio"), async (req, res) => {
  try {
    const apiKey = process.env.ANVE_API_KEY;
    const apiUrl = process.env.ANVE_API_URL;

    if (!apiKey) {
      return res.status(500).json({ error: "ANVE_API_KEY is not configured on the server" });
    }
    if (!apiUrl) {
      return res.status(500).json({ error: "ANVE_API_URL is not configured on the server" });
    }

    const text = req.body?.text;

    // Use global fetch (Node 18+). Your runtime is Node 25, so OK.
    if (req.file) {
      const form = new FormData();
      form.append("audio", new Blob([req.file.buffer], { type: req.file.mimetype || "audio/webm" }), req.file.originalname || "audio.webm");
      if (typeof text === "string" && text.trim()) form.append("text", text);

      const resp = await fetch(apiUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
        },
        body: form,
      });

      const contentType = resp.headers.get("content-type") || "";
      const payload = contentType.includes("application/json") ? await resp.json() : await resp.text();
      return res.status(resp.status).json(payload);
    }

    const resp = await fetch(apiUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text }),
    });

    const contentType = resp.headers.get("content-type") || "";
    const payload = contentType.includes("application/json") ? await resp.json() : await resp.text();
    return res.status(resp.status).json(payload);
  } catch (err) {
    console.error("❌ Anve proxy error:", err);
    return res.status(500).json({ error: err?.message || "Anve proxy error" });
  }
});

export default router;

