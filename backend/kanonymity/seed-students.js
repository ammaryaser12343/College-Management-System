require("dotenv").config({ path: __dirname + "/../.env" });
const mongoose = require("mongoose");
const Student = require("../models/details/student-details.model");
const Branch = require("../models/branch.model");
const Subject = require("../models/subject.model");
const Exam = require("../models/exam.model");
const bcrypt = require("bcryptjs");
const Marks = require("../models/marks.model");

const BRANCHES = [
  { branchId: "CS", name: "Computer Science" },
  { branchId: "IS", name: "Information Systems" },
  { branchId: "AI", name: "Artificial Intelligence" },
];

const run = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB");
  
  const branches = [];
  for (const b of BRANCHES) {
    branches.push(
      await Branch.findOneAndUpdate({ branchId: b.branchId }, b, { upsert: true, new: true })
    );
  }
  console.log(`Branches ready: ${branches.length}`);
  const COUNT = 300;
const FIRST_ENROLLMENT = 260001;

// Fixed-seed random numbers: everyone in the team gets the same data
let seed = 2026;
const rand = () => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
};
const pick = (list) => list[Math.floor(rand() * list.length)];
const between = (min, max) => min + Math.floor(rand() * (max - min + 1));

const FIRST_MALE = ["Ahmed", "Mohamed", "Omar", "Youssef", "Karim", "Mostafa", "Hassan", "Ali", "Amr", "Khaled", "Tarek", "Mahmoud"];
const FIRST_FEMALE = ["Nour", "Salma", "Mariam", "Farida", "Hana", "Yasmin", "Laila", "Aya", "Habiba", "Malak", "Reem", "Dina"];
const LAST = ["Hassan", "Ibrahim", "Mostafa", "Adel", "Saeed", "Fathy", "Ragab", "Shawky", "Mansour", "Lotfy", "Kamel", "Nabil"];
// [city, governorate]
const PLACES = [
  ["Nasr City", "Cairo"], ["Maadi", "Cairo"], ["Heliopolis", "Cairo"], ["Shubra", "Cairo"],
  ["Dokki", "Giza"], ["Haram", "Giza"], ["6th of October", "Giza"],
  ["Smouha", "Alexandria"], ["Sidi Gaber", "Alexandria"],
];
const BLOOD = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

  const exams = {};
  for (let sem = 1; sem <= 8; sem++) {
    const name = `Final Exam Semester ${sem}`;
    exams[sem] = await Exam.findOneAndUpdate(
      { name },
      { name, date: new Date("2026-06-15"), semester: sem, examType: "end", timetableLink: "none", totalMarks: 100 },
      { upsert: true, new: true }
    );
  }
  console.log(`Exams ready: ${Object.keys(exams).length}`);

  const subjects = {};
  for (const b of branches) {
    for (let sem = 1; sem <= 8; sem++) {
      subjects[`${b._id}-${sem}`] = [];
      for (const n of [1, 2]) {
        const code = `${b.branchId}${sem}0${n}`;
        subjects[`${b._id}-${sem}`].push(
          await Subject.findOneAndUpdate(
            { code },
            { name: `${b.branchId} Subject ${sem}.${n}`, code, branch: b._id, semester: sem, credits: 3 },
            { upsert: true, new: true }
          )
        );
      }
    }
  }
  console.log(`Subjects ready: ${branches.length * 8 * 2}`);

  // Remove fake students from a previous run (found by enrollment number,
  // because email is encrypted and cannot be searched)
    const oldIds = await Student.find({
    enrollmentNo: { $gte: FIRST_ENROLLMENT, $lt: FIRST_ENROLLMENT + COUNT },
  }).distinct("_id");
  await Marks.deleteMany({ studentId: { $in: oldIds } });

  const old = await Student.deleteMany({
    enrollmentNo: { $gte: FIRST_ENROLLMENT, $lt: FIRST_ENROLLMENT + COUNT },
  });
  console.log(`Removed ${old.deletedCount} fake students from a previous run`);

  // insertMany skips the model's save hook, so hash the password once here.
  // It still runs the AES setters, so personal fields are stored encrypted.
  const password = await bcrypt.hash("student123", 10);
  const students = [];
  for (let i = 1; i <= COUNT; i++) {
    const gender = rand() < 0.5 ? "male" : "female";
    const firstName = pick(gender === "male" ? FIRST_MALE : FIRST_FEMALE);
    const lastName = pick(LAST);
    const [city, state] = pick(PLACES);
    const semester = between(1, 8);
    const age = 17 + Math.ceil(semester / 2) + between(0, 2); // matches the year of study
    students.push({
      enrollmentNo: FIRST_ENROLLMENT + i - 1,
      firstName,
      middleName: pick(FIRST_MALE),
      lastName,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@students.test`,
      phone: "01" + String(between(0, 2)) + String(between(10000000, 99999999)),
      semester,
      branchId: pick(branches)._id,
      gender,
      dob: new Date(2026 - age, between(0, 11), between(1, 28)),
      address: `${between(1, 200)} Street ${between(1, 90)}`,
      city,
      state,
      pincode: String(between(11000, 21999)),
      country: "Egypt",
      bloodGroup: pick(BLOOD),
      password,
    });
  }
  const created = await Student.insertMany(students);
  console.log(`Created ${created.length} fake students`);
    // 2 marks per student: the 2 subjects of their branch and semester
  const marks = [];
  for (const s of created) {
    for (const subject of subjects[`${s.branchId}-${s.semester}`]) {
      marks.push({
        studentId: s._id,
        subjectId: subject._id,
        marksObtained: between(40, 100),
        semester: s.semester,
        examId: exams[s.semester]._id,
      });
    }
  }
  await Marks.insertMany(marks);
  console.log(`Created ${marks.length} marks`);

  const count = await Student.countDocuments();
  console.log(`Students in the database now: ${count}`);

  await mongoose.disconnect();
};

run().catch((error) => {
  console.error("Seeding failed:", error);
  process.exit(1);
});
