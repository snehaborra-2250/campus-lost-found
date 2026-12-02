import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { connectDB } from "./config/db.js";
import User from "./models/User.js";
import Item from "./models/Item.js";
dotenv.config();

const sampleItems = [
  ["Black water bottle","Bottle","Matte black bottle with a silver cap","Central Library","lost"],
  ["Blue student ID card","ID Card","Blue card found near the entrance","Main Block","found"],
  ["Wireless earbuds case","Electronics","White charging case, no earbuds inside","Cafeteria","lost"],
  ["Scientific calculator","Electronics","Casio calculator with initials on the back","Block B - Room 204","found"],
  ["Grey hoodie","Clothing","Grey hoodie left on a chair","Sports Complex","lost"],
  ["USB drive","Electronics","Small red 32GB USB drive","Computer Lab","found"],
  ["Keychain with two keys","Keys","Silver keychain with two keys","Parking Area","lost"],
  ["Lunch box","Other","Green lunch box with floral design","Cafeteria","found"],
  ["Notebook - Mathematics","Books","Spiral notebook with a blue cover","Block A - Room 105","lost"],
  ["Umbrella","Other","Foldable navy umbrella","Auditorium","found"]
];

await connectDB();
const email = process.env.ADMIN_EMAIL || "admin@campus.edu";
const password = process.env.ADMIN_PASSWORD || "ChangeThisAdminPassword123!";
let admin = await User.findOne({ email });
if (!admin) admin = await User.create({ name: "Campus Admin", email, password: await bcrypt.hash(password, 12), role: "admin" });

let demo = await User.findOne({ email: "demo.student@campus.edu" });
if (!demo) demo = await User.create({ name: "Demo Student", email: "demo.student@campus.edu", password: await bcrypt.hash("DemoStudent123!", 12) });

if (await Item.countDocuments() === 0) {
  await Item.insertMany(sampleItems.map(([title, category, description, location, type], i) => ({
    title, category, description, location, type, date: new Date(Date.now() - i * 86400000), reportedBy: demo._id
  })));
}
console.log("Seed complete. Admin:", email, "| Demo student: demo.student@campus.edu / DemoStudent123!");
process.exit(0);