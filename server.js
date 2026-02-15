const express = require("express");
const session = require("express-session");
const bodyParser = require("body-parser");
const path = require("path");
const XLSX = require("xlsx");
const fs = require("fs");

const app = express();
const PORT = 3000;

// File to store user data
const FILE_PATH = "users.xlsx";

// Load users from Excel file (if exists)
let users = [];
if (fs.existsSync(FILE_PATH)) {
  const workbook = XLSX.readFile(FILE_PATH);
  const sheet = workbook.Sheets["Users"];
  if (sheet) {
    users = XLSX.utils.sheet_to_json(sheet);
  }
}

// Save users to Excel file
function saveUsers() {
  const worksheet = XLSX.utils.json_to_sheet(users);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Users");
  XLSX.writeFile(workbook, FILE_PATH);
}

app.set("view engine", "ejs");
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));
app.use(
  session({
    secret: "my-secret",
    resave: false,
    saveUninitialized: false,
  })
);

app.get("/", (req, res) => {
  res.redirect("/login.html");
});

app.get("/memory-game", (req, res) => {
  res.sendFile(__dirname + "/public/memory-game.html");
});

app.get("/story", (req, res) => {
  res.sendFile(__dirname + "/public/story.html");
});

app.get("/color", (req, res) => {
  res.sendFile(__dirname + "/public/color.html");
});
app.get("/game", (req, res) => {
  res.sendFile(__dirname + "/public/game.html");
});

// Serve home only if logged in
app.get("/home", (req, res) => {
  if (req.session.user) {
    res.render("home", { username: req.session.user.username });
  } else {
    res.redirect("/login.html");
  }
});

// Register
app.post("/register", (req, res) => {
  const { username, password } = req.body;
  const exists = users.find((u) => u.username === username);
  if (exists) return res.send("User already exists.");
  users.push({ username, password });
  saveUsers(); // ✅ Save to Excel
  res.redirect("/login.html");
});

// Login
app.post("/login", (req, res) => {
  const { username, password } = req.body;
  const user = users.find(
    (u) => u.username === username && u.password === password
  );
  if (!user) return res.send("Invalid login.");
  req.session.user = user;
  res.redirect("/home");
});

// Logout
app.get("/logout", (req, res) => {
  req.session.destroy();
  res.redirect("/login.html");
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
