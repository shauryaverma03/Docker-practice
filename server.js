const express = require("express");
const app = express();
const path = require("path");
const { MongoClient } = require("mongodb");

const PORT = 3030;

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Serve HTML file
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// MongoDB URL (set MONGO_URL in env to override)
const MONGO_URL =
  process.env.MONGO_URL ||
  "mongodb://delta_admin:delta_password@localhost:27018/?authSource=admin";
const client = new MongoClient(MONGO_URL);
const db = client.db("my-sample-db");

async function connectToMongo() {
  await client.connect();
  console.log("Connected successfully to MongoDB");
}

// 👉 GET all users
app.get("/getUsers", async (req, res) => {
  try {
    const data = await db.collection("users").find({}).toArray();
    res.send(data);
  } catch (error) {
    console.error("Failed to fetch users:", error);
    res.status(500).send({ message: "Failed to fetch users", error: error.message });
  }
});

// 👉 POST new user
app.post("/addUser", async (req, res) => {
  try {
    const userObj = req.body;
    const data = await db.collection("users").insertOne(userObj);

    console.log(data);
    console.log("Data inserted in DB");

    res.send({ message: "User added successfully", data });
  } catch (error) {
    console.error("Failed to add user:", error);
    res.status(500).send({ message: "Failed to add user", error: error.message });
  }
});

async function startServer() {
  try {
    await connectToMongo();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

process.on("SIGINT", async () => {
  await client.close();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  await client.close();
  process.exit(0);
});

startServer();