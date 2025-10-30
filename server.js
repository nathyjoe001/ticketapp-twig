import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import cookieParser from "cookie-parser";
import bodyParser from "body-parser";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// ----------------------
// Simple session helper
// ----------------------
const SESSION_COOKIE = "ticketapp_session";

function saveSession(res, data) {
  // Store session in a cookie (expires in 1 day)
  res.cookie(SESSION_COOKIE, JSON.stringify(data), { maxAge: 24 * 60 * 60 * 1000, httpOnly: true });
}

function getSession(req) {
  const cookie = req.cookies[SESSION_COOKIE];
  if (!cookie) return null;
  try {
    return JSON.parse(cookie);
  } catch (err) {
    return null;
  }
}

function clearSession(res) {
  res.clearCookie(SESSION_COOKIE);
}

// ----------------------
// Middleware
// ----------------------
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

// ----------------------
// Twig setup
// ----------------------
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "twig");

// ----------------------
// Routes
// ----------------------

// Landing page
app.get("/", (req, res) => {
  const session = getSession(req);
  res.render("pages/index", { user: session ? session.user : null });
});

// Login page
app.get("/auth/login", (req, res) => {
  const session = getSession(req);
  if (session) return res.redirect("/dashboard");
  res.render("pages/login");
});

// Signup page
app.get("/auth/signup", (req, res) => {
  const session = getSession(req);
  if (session) return res.redirect("/dashboard");
  res.render("pages/signup");
});

// Dashboard (protected)
app.get("/dashboard", (req, res) => {
  const session = getSession(req);
  if (!session) return res.redirect("/auth/login");
  res.render("pages/dashboard", { user: session.user });
});

// POST Login
app.post("/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.send("Please fill in all fields");

  // For demo purposes, any email/password combination works
  saveSession(res, { user: { email } });
  res.redirect("/dashboard");
});

// POST Signup
app.post("/auth/signup", (req, res) => {
  const { email, password, confirm_password } = req.body;
  if (!email || !password || !confirm_password) return res.send("Please fill in all fields");
  if (password !== confirm_password) return res.send("Passwords do not match");

  // In real project, save user to DB here
  res.redirect("/auth/login");
});

// Logout
app.get("/auth/logout", (req, res) => {
  clearSession(res);
  res.redirect("/");
});

// ----------------------
// Start server
// ----------------------
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
