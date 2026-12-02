require("dotenv").config();
const mongoose = require("mongoose");

const connectToMongo = async () => {
  const mongoURI = process.env.MONGODB_URI;
  if (!mongoURI) {
    throw new Error("MONGODB_URI is not set. Add it to backend/.env.");
  }

  await mongoose.connect(mongoURI);
  console.log("Connected to MongoDB Successfully");
};

module.exports = connectToMongo;
