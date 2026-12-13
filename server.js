// Minimal starter — reshape to your app.
const express = require("express");
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static("public"));

app.get("/api/health", (req, res) => {
  res.json({ ok: true, app: "collab-webapp" });
});

app.listen(PORT, () => console.log(`collab-webapp on http://localhost:${PORT}`));
