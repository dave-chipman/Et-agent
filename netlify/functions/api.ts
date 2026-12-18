
import { connectLambda } from "@netlify/blobs";
import serverless from "serverless-http";
import app from "../../apps/API/src/app.js";

const expressHandler = serverless(app);

export const handler = async (
  event: Parameters<typeof connectLambda>[0],
  context: Parameters<typeof expressHandler>[1]
) => {
  // Initialize Netlify Blobs for Lambda compatibility.
  connectLambda(event);

  // Pass the request to Express.
  return expressHandler(event, context);
};
