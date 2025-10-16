import * as dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";
import authRouter from "./routes/auth";
import vaultRouter from "./routes/vault";
import adminRouter from "./routes/admin";
import uploadRouter from "./routes/upload";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => res.json({ ok: true }));
app.use("/api", authRouter);
app.use("/api", vaultRouter);
app.use("/api", adminRouter);
app.use("/api", uploadRouter);

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`API listening on ${port}`);
});