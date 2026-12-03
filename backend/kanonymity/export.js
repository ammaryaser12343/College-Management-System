// Exports every student, decrypted, to students_raw.csv for k-anonymity.
// Run from the backend folder:  node kanonymity/export.js
// The CSV holds personal data: never commit it.
require("dotenv").config({ path: __dirname + "/../.env" });
const mongoose = require("mongoose");
const Student = require("../models/details/student-details.model");
require("../models/branch.model"); 
const fs = require("fs");
const path = require("path");
const Marks = require("../models/marks.model");

const OUTPUT = path.join(__dirname, "students_raw.csv");
const COLUMNS = [
  "enrollmentNo", "firstName", "lastName", "email", "phone", "address", "pincode",
  "dob", "gender", "city", "state", "semester", "branch", "bloodGroup", "avgMark",
];

// Put quotes around a value if it holds a comma, quote or new line
const csvValue = (value) => {
  const text = value === undefined || value === null ? "" : String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

// Date as YYYY-MM-DD in local time (avoids the UTC one-day shift)
const localDate = (d) => {
  if (!d) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
const run = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB");

  // No .lean(): the model's getters must run to decrypt the AES fields
  const docs = await Student.find().populate("branchId", "name");
  const students = docs.map((d) => d.toObject({ getters: true }));
  console.log(`Found ${students.length} students`);

  // Average mark per student: total / count
  const marks = await Marks.find().select("studentId marksObtained").lean();
  const totals = new Map(); // studentId -> { sum, count }
  for (const m of marks) {
    const key = String(m.studentId);
    const t = totals.get(key) || { sum: 0, count: 0 };
    t.sum += m.marksObtained;
    t.count += 1;
    totals.set(key, t);
  }

  // One CSV row per student
  const lines = [COLUMNS.join(",")];
  for (const s of students) {
    const t = totals.get(String(s._id));
    const row = {
      enrollmentNo: s.enrollmentNo,
      firstName: s.firstName,
      lastName: s.lastName,
      email: s.email,
      phone: s.phone,
      address: s.address,
      pincode: s.pincode,
      dob: localDate(s.dob),
      gender: s.gender,
      city: s.city,
      state: s.state,
      semester: s.semester,
      branch: s.branchId ? s.branchId.name : "",
      bloodGroup: s.bloodGroup,
      avgMark: t ? (t.sum / t.count).toFixed(1) : "",
    };
    lines.push(COLUMNS.map((c) => csvValue(row[c])).join(","));
  }
  fs.writeFileSync(OUTPUT, lines.join("\n") + "\n");
  console.log(`Wrote ${students.length} rows to ${OUTPUT}`);

  await mongoose.disconnect();
};

run().catch((error) => {
  console.error("Export failed:", error);
  process.exit(1);
});
