require("dotenv").config();
const https = require("https"); // creates HTTPS servers
const fs = require("fs");       // reads files from disk
const helmet = require("helmet");
const connectToMongo = require("./database/db");
const express = require("express");
const app = express();
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
const path = require("path");
const port = Number(process.env.PORT) || 4000;
var cors = require("cors");

app.use(
  cors({
    origin: process.env.FRONTEND_API_LINK,
  })
);

app.use(express.json()); //to convert request data to json

app.get("/", (req, res) => {
  res.send("Hello 👋 I am Working Fine 🚀");
});

app.use("/media", express.static(path.join(__dirname, "media")));

app.use("/api/admin", require("./routes/details/admin-details.route"));
app.use("/api/faculty", require("./routes/details/faculty-details.route"));
app.use("/api/student", require("./routes/details/student-details.route"));

app.use("/api/branch", require("./routes/branch.route"));
app.use("/api/subject", require("./routes/subject.route"));
app.use("/api/notice", require("./routes/notice.route"));
app.use("/api/timetable", require("./routes/timetable.route"));
app.use("/api/material", require("./routes/material.route"));
app.use("/api/exam", require("./routes/exam.route"));
app.use("/api/marks", require("./routes/marks.route"));
app.use("/api/mfa", require("./routes/mfa.route"));

const startServer = async () => {
  await connectToMongo();
  const key = fs.readFileSync(process.env.TLS_KEY);
  const cert = fs.readFileSync(process.env.TLS_CERT);
  https.createServer({ key, cert }, app).listen(port, () => {
    console.log(`Server Listening On https://localhost:${port}`);
  });
};

startServer().catch((error) => {
  console.error("Failed to start backend:", error);
  process.exitCode = 1;
});
