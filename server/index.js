// server/index.ts
const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");


const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());

// Store sessions in memory
const sessions = {};

app.post("/chat", (req, res) => {
  const { sessionId, transcript } = req.body;
  if (!sessionId || !transcript) return res.status(400).json({ error: "Missing sessionId or transcript" });

  if (!sessions[sessionId]) sessions[sessionId] = [];

  const session = sessions[sessionId];

  // Determine bot reply
  let botReply = "";

  const lastBot = session.filter(m => m.sender === "Bot").pop();
  if (!lastBot) {
    // First message
    botReply = "Hello! Please mention your name and the purpose of your call.";
  } else if (lastBot.text.includes("Please mention your name")) {
    // User replied with name and purpose
    botReply = "Thanks, your response is saved. The owner will get back to you soon.";
  } else {
    // Subsequent messages
    botReply = "Thanks for the info. The owner will get back to you shortly.";
  }

  session.push({ sender: "User", text: transcript });
  session.push({ sender: "Bot", text: botReply });

  res.json({ reply: botReply });
});

app.post("/summarize", (req, res) => {
  const { sessionId } = req.body;
  if (!sessions[sessionId]) return res.status(404).json({ error: "Session not found" });

  const conversation = sessions[sessionId];
  const summary = conversation.map(m => `${m.sender}: ${m.text}`).join("\n");

  res.json({ summary });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
