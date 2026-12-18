
import { Router } from "express";
import fs from "node:fs";
import path from "node:path";

import {
  getContentIdeas,
  saveContentIdea,
  deleteContentIdea
} from "./services/contentStore.js";

import { getCompanyKnowledge } from "./services/knowledgeService.js";
import { buildAgentSystemPrompt } from "./services/agentPromptService.js";
import { generateAIResponse, getAIConfiguration } from "./services/aiService.js";
import { knowledgeDirectory } from "./services/knowledgePaths.js";

import {
  generalRateLimit,
  aiRateLimit
} from "./middleware/rateLimit.js";


import {
  verifyAccessPassword,
  createSessionToken,
  setSessionCookie,
  clearSessionCookie,
  requireAuth
} from "./middleware/auth.js";

import { authRateLimit } from "./middleware/rateLimit.js";


const router = Router();

const companyProfilePath = path.join(
  knowledgeDirectory,
  "et-tech-profile.json"
);

router.use(generalRateLimit);


// Admin login
router.post("/auth/login", authRateLimit, (req, res) => {
  const password = req.body?.password;

  if (typeof password !== "string" || !password) {
    return res.status(400).json({
      success: false,
      error: "Password is required."
    });
  }

  if (!verifyAccessPassword(password)) {
    return res.status(401).json({
      success: false,
      error: "Invalid password."
    });
  }

  setSessionCookie(res);

  return res.json({
    success: true,
    authenticated: true,
    message: "Login successful."
  });
});

// Admin logout
router.post("/auth/logout", (_req, res) => {
  clearSessionCookie(res);

  return res.json({
    success: true,
    message: "Logged out successfully."
  });
});

// Require authentication for all remaining API routes
router.use(requireAuth);

// Check current login session
router.get("/auth/session", (_req, res) => {
  res.json({
    success: true,
    authenticated: true
  });
});


// System status
router.get("/status", (_req, res) => {
  const aiConfiguration = getAIConfiguration();

  res.json({
    success: true,
    application: "ET Autopilot",
    company: "E.T Tech",
    status: "operational",
    aiConfigured: aiConfiguration.configured,
    aiProvider: aiConfiguration.provider,
    version: "1.0.0"
  });
});

// Company intelligence
router.get("/company", (_req, res) => {
  try {
    if (!fs.existsSync(companyProfilePath)) {
      return res.status(404).json({
        success: false,
        error: "Company profile not found."
      });
    }

    const profile = JSON.parse(
      fs.readFileSync(companyProfilePath, "utf-8")
    );

    return res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    console.error("Company intelligence error:", error);

    return res.status(500).json({
      success: false,
      error: "Unable to retrieve company information."
    });
  }
});

// Application modules
router.get("/modules", (_req, res) => {
  res.json({
    success: true,
    modules: [
      { id: "company-intelligence", name: "Company Intelligence", status: "foundation" },
      { id: "market-intelligence", name: "Market Intelligence", status: "planned" },
      { id: "content-engine", name: "Content Engine", status: "foundation" },
      { id: "growth-engine", name: "Growth Engine", status: "planned" },
      { id: "customer-engagement", name: "Customer Engagement", status: "planned" },
      { id: "performance-intelligence", name: "Performance Intelligence", status: "planned" }
    ]
  });
});

// Retrieve saved content ideas
router.get("/content-ideas", async (_req, res) => {
  try {
    const ideas = await getContentIdeas();

    return res.json({
      success: true,
      data: ideas
    });
  } catch (error) {
    console.error("Content retrieval error:", error);

    return res.status(500).json({
      success: false,
      error: "Unable to retrieve content ideas."
    });
  }
});

// Save a new content idea
router.post("/content-ideas", async (req, res) => {
  const { text, platform } = req.body ?? {};

  if (
    typeof text !== "string" ||
    !text.trim() ||
    typeof platform !== "string" ||
    !platform.trim()
  ) {
    return res.status(400).json({
      success: false,
      error: "A valid content idea and platform are required."
    });
  }

  if (
    text.trim().length > 5000 ||
    platform.trim().length > 100
  ) {
    return res.status(400).json({
      success: false,
      error: "Content text or platform name is too long."
    });
  }

  try {
    const idea = await saveContentIdea(text, platform);

    return res.status(201).json({
      success: true,
      data: idea
    });
  } catch (error) {
    console.error("Content saving error:", error);

    return res.status(500).json({
      success: false,
      error: "Unable to save content idea."
    });
  }
});

// Delete a content idea
router.delete("/content-ideas/:id", async (req, res) => {
  try {
    const deleted = await deleteContentIdea(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: "Content idea not found."
      });
    }

    return res.json({
      success: true,
      message: "Content idea deleted."
    });
  } catch (error) {
    console.error("Content deletion error:", error);

    return res.status(500).json({
      success: false,
      error: "Unable to delete content idea."
    });
  }
});

// Complete E.T Tech knowledge
router.get("/knowledge", (_req, res) => {
  try {
    const knowledge = getCompanyKnowledge();

    return res.json({
      success: true,
      data: knowledge
    });
  } catch (error) {
    console.error("Knowledge retrieval error:", error);

    return res.status(500).json({
      success: false,
      error: "Unable to load E.T Tech knowledge files."
    });
  }
});

// Agent instructions
router.get("/agent/instructions", (_req, res) => {
  try {
    const systemPrompt = buildAgentSystemPrompt();
    const aiConfiguration = getAIConfiguration();

    return res.json({
      success: true,
      agent: "ET Autopilot",
      status: "instructions_ready",
      aiConnected: aiConfiguration.configured,
      systemPrompt
    });
  } catch (error) {
    console.error("Agent instruction error:", error);

    return res.status(500).json({
      success: false,
      error: "Unable to build agent instructions."
    });
  }
});

// AI agent conversation
router.post("/agent/chat", aiRateLimit, async (req, res) => {
  try {
    const messages = req.body?.messages;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        success: false,
        error: "A conversation history is required."
      });
    }

    if (messages.length > 30) {
      return res.status(400).json({
        success: false,
        error: "Conversation history cannot exceed 30 messages."
      });
    }

    const validMessages = [];

    for (const message of messages) {
      if (
        !message ||
        !["user", "assistant"].includes(message.role) ||
        typeof message.content !== "string" ||
        !message.content.trim() ||
        message.content.length > 5000
      ) {
        return res.status(400).json({
          success: false,
          error: "The conversation contains an invalid message."
        });
      }

      validMessages.push({
        role: message.role,
        content: message.content.trim()
      });
    }

    if (validMessages[validMessages.length - 1].role !== "user") {
      return res.status(400).json({
        success: false,
        error: "The latest conversation message must be from the user."
      });
    }

    const totalCharacters = validMessages.reduce(
      (total, message) => total + message.content.length,
      0
    );

    if (totalCharacters > 20000) {
      return res.status(400).json({
        success: false,
        error: "The conversation is too long. Start a new conversation."
      });
    }

    const systemPrompt = buildAgentSystemPrompt();

    const result = await generateAIResponse({
      systemPrompt,
      messages: validMessages
    });

    if (!result.success) {
      return res.status(503).json(result);
    }

    return res.json(result);
  } catch (error) {
    console.error("Agent chat error:", error);

    return res.status(500).json({
      success: false,
      error: "The agent could not process your conversation."
    });
  }
});

export default router;
