const express = require("express");
const os = require("os");

const app = express();
app.use(express.json());

// Simple request logger: every request shows up in the terminal / Docker logs
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
  next();
});

// In-memory data (resets every time the server restarts)
const courses = [
  { id: 1, code: "CSE343", name: "Web Development", credits: 3 },
  { id: 2, code: "CSE231", name: "Data Structures", credits: 3 },
  { id: 3, code: "CSE351", name: "Operating Systems", credits: 4 },
];
let nextCourseId = 4;

const students = [
  { id: 1, name: "Ali", courseIds: [1, 2] },
  { id: 2, name: "Mona", courseIds: [3] },
];

// Change this text during the demo to show that a rebuild is needed
const MESSAGE = "Hello from Lab 10! (version 1)";

app.get("/", (req, res) => {
  res.send(`<h1>${MESSAGE}</h1>
    <p>Try <a href="/api/health">/api/health</a>,
    <a href="/api/info">/api/info</a>,
    <a href="/api/courses">/api/courses</a>,
    <a href="/api/students">/api/students</a> and
    <a href="/api/stats">/api/stats</a></p>`);
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", uptimeSeconds: Math.round(process.uptime()) });
});

// Shows WHERE the app is running: compare your laptop, Docker and Railway
app.get("/api/info", (req, res) => {
  res.json({
    hostname: os.hostname(),
    platform: os.platform(),
    nodeVersion: process.version,
    cpus: os.cpus().length,
    totalMemoryMB: Math.round(os.totalmem() / 1024 / 1024),
  });
});

// ---------- Courses ----------

// List all courses, or search with ?q=web
app.get("/api/courses", (req, res) => {
  const q = String(req.query.q || "").toLowerCase();
  const result = courses.filter(
    (c) => c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)
  );
  res.json(result);
});

app.get("/api/courses/:id", (req, res) => {
  const course = courses.find((c) => c.id === Number(req.params.id));
  if (!course) return res.status(404).json({ error: "Course not found" });
  res.json(course);
});

app.post("/api/courses", (req, res) => {
  const { code, name, credits = 3 } = req.body || {};
  if (!code || !name) return res.status(400).json({ error: "code and name are required" });
  const course = { id: nextCourseId++, code, name, credits };
  courses.push(course);
  res.status(201).json(course);
});

app.put("/api/courses/:id", (req, res) => {
  const course = courses.find((c) => c.id === Number(req.params.id));
  if (!course) return res.status(404).json({ error: "Course not found" });
  const { code, name, credits } = req.body || {};
  if (code) course.code = code;
  if (name) course.name = name;
  if (credits) course.credits = credits;
  res.json(course);
});

app.delete("/api/courses/:id", (req, res) => {
  const index = courses.findIndex((c) => c.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ error: "Course not found" });
  const [removed] = courses.splice(index, 1);
  res.json(removed);
});

// ---------- Students ----------

app.get("/api/students", (req, res) => {
  res.json(students);
});

app.get("/api/students/:id/courses", (req, res) => {
  const student = students.find((s) => s.id === Number(req.params.id));
  if (!student) return res.status(404).json({ error: "Student not found" });
  res.json(courses.filter((c) => student.courseIds.includes(c.id)));
});

// ---------- Stats ----------

app.get("/api/stats", (req, res) => {
  res.json({
    totalCourses: courses.length,
    totalStudents: students.length,
    totalCredits: courses.reduce((sum, c) => sum + Number(c.credits), 0),
  });
});

// Unknown routes
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Railway provides PORT; locally and in Docker it falls back to 5000
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});