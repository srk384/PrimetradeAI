import express, { text } from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import dotenv from "dotenv";
import bodyParser from "body-parser";
const app = express();
const port = 3000;
import authRoutes from "./routes/auth.routes.js";
import postRoutes from "./routes/post.routes.js";

dotenv.config();

// middlewares
app.use(cors());
app.use(bodyParser.json());
app.use(express.urlencoded({ extended: true }));

// db connection
connectDB();

app.get("/", (req, res) => {
  res.send("Hello World!");
});

// Routes
app.use("/auth", authRoutes);
app.use("/api/posts", postRoutes);

app.listen(port, () => {
  console.log(`server is running at port: ${port}`);
});
