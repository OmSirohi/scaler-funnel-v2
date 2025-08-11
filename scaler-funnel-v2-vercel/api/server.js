
import app from "../server.js";
import serverless from "serverless-http";
export const config = { runtime: "nodejs18.x" };
export default serverless(app);
