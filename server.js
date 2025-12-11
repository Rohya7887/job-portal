// server.js
const express = require("express");
const fs = require("fs");
const path = require("path");
const cors = require("cors");
const bodyParser = require("body-parser");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const DB_FILE = path.join(__dirname, "db.json");
const PORT = process.env.PORT || 5000;
const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET || "dev_access_secret_please_change";
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET || "dev_refresh_secret_please_change";

// read/write helpers
const readDB = () => JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
const writeDB = (data) => fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(bodyParser.json());

// helper to generate tokens
const generateAccessToken = (user) => {
  // short lived (e.g., 15m)
  return jwt.sign({ id: user.id, email: user.email, role: user.role }, ACCESS_TOKEN_SECRET, { expiresIn: "15m" });
};
const generateRefreshToken = (user) => {
  // longer (e.g., 7d)
  return jwt.sign({ id: user.id }, REFRESH_TOKEN_SECRET, { expiresIn: "7d" });
};

// --- AUTH ROUTES ---

app.post("/api/auth/register", async (req, res) => {
  const { name, email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: "Email & password required" });

  const db = readDB();
  const exists = db.users.find(u => u.email === email);
  if (exists) return res.status(400).json({ message: "Email already registered" });

  const hashed = await bcrypt.hash(password, 8);
  const id = db.users.length ? Math.max(...db.users.map(u => u.id)) + 1 : 1;
  const newUser = { id, name: name || "", email, password: hashed, role: "user" };
  db.users.push(newUser);

  // create tokens
  const accessToken = generateAccessToken(newUser);
  const refreshToken = generateRefreshToken(newUser);

  // store refresh token
  db.tokens.push({ id: db.tokens.length ? Math.max(...db.tokens.map(t => t.id)) + 1 : 1, userId: id, refreshToken });
  writeDB(db);

  const userSanitized = { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role };
  res.json({ accessToken, refreshToken, user: userSanitized });
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const db = readDB();
  const user = db.users.find(u => u.email === email);
  if (!user) return res.status(401).json({ message: "Invalid credentials" });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(401).json({ message: "Invalid credentials" });

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  db.tokens.push({ id: db.tokens.length ? Math.max(...db.tokens.map(t => t.id)) + 1 : 1, userId: user.id, refreshToken });
  writeDB(db);

  const userSanitized = { id: user.id, name: user.name, email: user.email, role: user.role };
  res.json({ accessToken, refreshToken, user: userSanitized });
});

app.post("/api/auth/refresh", (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(401).json({ message: "No refresh token provided" });

  const db = readDB();
  const stored = db.tokens.find(t => t.refreshToken === refreshToken);
  if (!stored) return res.status(401).json({ message: "Invalid refresh token" });

  try {
    const payload = jwt.verify(refreshToken, REFRESH_TOKEN_SECRET);
    const user = db.users.find(u => u.id === payload.id);
    if (!user) return res.status(401).json({ message: "User not found" });

    const accessToken = generateAccessToken(user);
    // optionally rotate refresh token:
    const newRefreshToken = generateRefreshToken(user);
    // replace stored token
    stored.refreshToken = newRefreshToken;
    writeDB(db);

    res.json({ accessToken, refreshToken: newRefreshToken });
  } catch (err) {
    return res.status(401).json({ message: "Refresh token invalid or expired" });
  }
});

app.post("/api/auth/logout", (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(400).json({ message: "Refresh token required" });
  const db = readDB();
  db.tokens = db.tokens.filter(t => t.refreshToken !== refreshToken);
  writeDB(db);
  res.json({ ok: true });
});

// --- PROTECTED MIDDLEWARE ---
const authenticate = (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ message: "No token provided" });
  const parts = auth.split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer") return res.status(401).json({ message: "Malformed token" });
  const token = parts[1];
  try {
    const payload = jwt.verify(token, ACCESS_TOKEN_SECRET);
    req.user = payload; // { id, email, role, iat, exp }
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

// --- JOBS ROUTES ---
app.get("/api/jobs", (req, res) => {
  const db = readDB();
  res.json(db.jobs);
});

app.get("/api/jobs", (req, res) => {
  const db = readDB();
  // जर ?pretty=1 असे URL मध्ये असेल तर pretty print करा
  if (req.query.pretty === "1") {
    res.setHeader("Content-Type", "application/json");
    return res.send(JSON.stringify(db.jobs, null, 2));
  }
  // normal compact response
  res.json(db.jobs);
});



app.post("/api/jobs/:id/apply", (req, res) => {
  const db = readDB();
  const jobId = Number(req.params.id);
  const id = db.applications.length ? Math.max(...db.applications.map(a => a.id)) + 1 : 1;
  const appObj = { id, jobId, ...req.body };
  db.applications.push(appObj);
  writeDB(db);
  res.status(201).json(appObj);
});

app.use("/api", (req, res) => {
  res.status(404).json({ message: "API route not found" });
});


app.listen(PORT, () => {
  console.log(`Dev API running on ${PORT}`);
});
