/**
 * scripts/gemini-autofix.ts
 * 
 * Autonomous AI Agent using Node.js v18+ native fetch and direct Google Gemini REST API calls.
 * Auto-detects active models, handles retries, provides file-system tools, and autonomously builds & fixes code.
 */

import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';

// 1. בדיקת מפתח API
const API_KEY = process.env.GEMINI_API_KEY;
if (!API_KEY) {
  console.error("❌ Error: GEMINI_API_KEY environment variable is not set.");
  console.error("Set it in PowerShell: $env:GEMINI_API_KEY=\"your_api_key_here\"");
  process.exit(1);
}

const MAX_ITERATIONS = 30;

// 2. הגדרת ה-Tools (Function Declarations)
const toolsDeclaration = [
  {
    functionDeclarations: [
      {
        name: "listFiles",
        description: "Lists files and subdirectories in a given directory path to explore project structure.",
        parameters: {
          type: "OBJECT",
          properties: {
            dirPath: {
              type: "STRING",
              description: "Relative path to directory to list (e.g. 'src' or 'src/components'). Defaults to '.' if omitted."
            }
          },
          required: []
        }
      },
      {
        name: "readFile",
        description: "Reads file content from the given relative or absolute path.",
        parameters: {
          type: "OBJECT",
          properties: {
            filePath: {
              type: "STRING",
              description: "Path to the file."
            }
          },
          required: ["filePath"]
        }
      },
      {
        name: "writeFile",
        description: "Writes content to a file at the given path, creating parent directories if needed.",
        parameters: {
          type: "OBJECT",
          properties: {
            filePath: {
              type: "STRING",
              description: "Path to the file."
            },
            content: {
              type: "STRING",
              description: "Text content to write."
            }
          },
          required: ["filePath", "content"]
        }
      },
      {
        name: "runJest",
        description: "Runs Jest tests with --no-cache and --json and returns detailed test results.",
        parameters: {
          type: "OBJECT",
          properties: {},
          required: []
        }
      }
    ]
  }
];

// 3. מימוש ה-Tools המקומיים
function executeListFiles(dirPath: string = "."): Record<string, any> {
  try {
    const targetPath = dirPath || ".";
    const absPath = path.resolve(process.cwd(), targetPath);
    if (!fs.existsSync(absPath)) {
      return { error: `Directory not found: ${dirPath}` };
    }
    const entries = fs.readdirSync(absPath, { withFileTypes: true });
    const files = entries.map((e) => ({
      name: e.name,
      type: e.isDirectory() ? "directory" : "file",
      path: path.relative(process.cwd(), path.join(absPath, e.name)).replace(/\\/g, "/")
    }));
    return { dirPath: targetPath, files };
  } catch (err: any) {
    return { error: `Failed to list directory ${dirPath}: ${err.message}` };
  }
}

function executeReadFile(filePath: string): Record<string, any> {
  try {
    const absPath = path.resolve(process.cwd(), filePath);
    if (!fs.existsSync(absPath)) {
      return { error: `File not found: ${filePath}` };
    }
    const content = fs.readFileSync(absPath, "utf-8");
    return { filePath, content };
  } catch (err: any) {
    return { error: `Failed to read ${filePath}: ${err.message}` };
  }
}

function executeWriteFile(filePath: string, content: string): Record<string, any> {
  try {
    const absPath = path.resolve(process.cwd(), filePath);
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    fs.writeFileSync(absPath, content, "utf-8");
    console.log(`  💾 [FS] Wrote file: ${filePath}`);
    return { success: true, filePath, message: "File written successfully." };
  } catch (err: any) {
    return { error: `Failed to write ${filePath}: ${err.message}` };
  }
}

function executeRunJest(): Record<string, any> {
  console.log("  🧪 [Jest] Running test suite...");
  try {
    const stdout = execSync("npx jest --no-cache --json", {
      encoding: "utf-8",
      stdio: "pipe"
    });

    let parsed: any;
    try {
      parsed = JSON.parse(stdout);
    } catch {
      parsed = { rawOutput: stdout };
    }

    console.log("  ✅ [Jest] All tests passed!");
    return {
      success: true,
      numPassedTests: parsed.numPassedTests,
      numTotalTests: parsed.numTotalTests,
      summary: "All tests passed successfully."
    };
  } catch (error: any) {
    console.log("  ❌ [Jest] Tests failed!");
    const stdout = error.stdout ? error.stdout.toString() : "";
    const stderr = error.stderr ? error.stderr.toString() : "";

    let parsed: any = null;
    try {
      parsed = JSON.parse(stdout);
    } catch {
      // Ignore JSON parse error
    }

    if (parsed) {
      const failures = parsed.testResults
        ?.filter((tr: any) => tr.status === "failed")
        .map((tr: any) => ({
          name: tr.name,
          message: tr.message,
          assertionFailures: tr.assertionResults
            ?.filter((ar: any) => ar.status === "failed")
            .map((ar: any) => ({
              title: ar.title,
              failureMessages: ar.failureMessages
            }))
        }));

      return {
        success: false,
        numFailedTests: parsed.numFailedTests,
        numPassedTests: parsed.numPassedTests,
        numTotalTests: parsed.numTotalTests,
        failures
      };
    }

    return {
      success: false,
      error: error.message,
      rawOutput: stdout || stderr
    };
  }
}

// 4. שליפת רשימת מודלים פעילים
async function fetchModelsFromApi(): Promise<string[]> {
  const fallbackList = [
    "gemini-flash-latest",
    "gemini-pro-latest",
    "gemini-1.5-flash",
    "gemini-1.5-pro"
  ];

  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`);
    if (res.ok) {
      const data: any = await res.json();
      const models: any[] = data.models || [];
      const names = models
        .filter((m: any) => m.supportedGenerationMethods?.includes("generateContent"))
        .map((m: any) => m.name.replace(/^models\//, ""))
        .filter((m: string) => m.startsWith("gemini-") && !m.includes("2.5") && !m.includes("2.0"));

      if (names.length > 0) {
        return Array.from(new Set([...fallbackList, ...names]));
      }
    }
  } catch {
    // במידה ונכשלה הפנייה, יוחזר מנגנון ברירת המחדל
  }

  return fallbackList;
}

// 5. הלולאה האוטונומית
async function runAgent(userPrompt: string) {
  let candidateModels = process.env.GEMINI_MODEL
    ? [process.env.GEMINI_MODEL]
    : await fetchModelsFromApi();

  const preferredOrder = [
    "gemini-flash-latest",
    "gemini-pro-latest",
    "gemini-1.5-flash",
    "gemini-1.5-pro"
  ];

  candidateModels.sort((a, b) => {
    const ia = preferredOrder.indexOf(a);
    const ib = preferredOrder.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  let activeModelIndex = 0;

  async function sendRequest(payload: any): Promise<{ data: any; modelName: string }> {
    let retries = 0;

    while (activeModelIndex < candidateModels.length) {
      const modelName = candidateModels[activeModelIndex];
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${API_KEY}`;

      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });

        if (response.ok) {
          const data = await response.json();
          return { data, modelName: modelName ?? 'gemini-flash-latest' };
        }

        const errText = await response.text();
        const isRetryable = response.status === 503 || response.status === 429 || errText.includes("UNAVAILABLE") || errText.includes("high demand");
        const isNotFound = response.status === 404 || errText.includes("NOT_FOUND") || errText.includes("no longer available");

        if (isRetryable && retries < 2) {
          retries++;
          console.warn(`⚠️ Model [${modelName}] busy (503/429). Retrying in 2 seconds...`);
          await new Promise((res) => setTimeout(res, 2000));
          continue;
        }

        if (isNotFound || isRetryable) {
          activeModelIndex++;
          retries = 0;
          continue;
        }

        console.error(`❌ Gemini API Error (${modelName}):`, errText);
        throw new Error(`HTTP ${response.status} - ${response.statusText}`);
      } catch (err: any) {
        if (err.message?.includes("HTTP")) throw err;
        activeModelIndex++;
        retries = 0;
      }
    }

    throw new Error("None of the candidate Gemini models were accessible.");
  }

  console.log(`\n🚀 Starting Agent Loop with Prompt:\n"${userPrompt}"\n`);

  const contents: any[] = [
    {
      role: "user",
      parts: [{ text: userPrompt }]
    }
  ];

  const systemInstruction = {
    parts: [
      {
        text: `You are an autonomous AI coding agent for a Next.js/TypeScript project.
Your goal is to build requested components, write Jest tests, execute the test suite, and automatically fix code until all tests pass.

Action Guidelines:
1. Be decisive and action-oriented. Do not spend too many turns scanning directories.
2. If building a new component, create it in 'src/components/ActiveWorkoutView.tsx' and its test file in 'src/components/__tests__/ActiveWorkoutView.test.tsx' unless specific files exist.
3. Use 'writeFile' to create/update the component and test files directly.
4. Immediately run 'runJest' after modifying files to verify test passes.
5. If 'runJest' fails, analyze assertion errors, fix code using 'writeFile', and re-run 'runJest' until all tests pass.
6. Once all tests pass, provide a concise summary and complete execution.`
      }
    ]
  };

  for (let iteration = 1; iteration <= MAX_ITERATIONS; iteration++) {
    const payload = {
      contents,
      tools: toolsDeclaration,
      systemInstruction
    };

    const { data, modelName } = await sendRequest(payload);

    console.log(`--- Iteration ${iteration}/${MAX_ITERATIONS} [Model: ${modelName}] ---`);

    const candidate = data.candidates?.[0];

    if (!candidate || !candidate.content || !candidate.content.parts) {
      console.log("⚠️ No response content received from Gemini.");
      break;
    }

    const modelParts = candidate.content.parts;

    contents.push({
      role: "model",
      parts: modelParts
    });

    let hasToolCall = false;
    const functionResponseParts: any[] = [];

    for (const part of modelParts) {
      if (part.text) {
        console.log(`🤖 Agent:\n${part.text}`);
      }

      if (part.functionCall) {
        hasToolCall = true;
        const { name, args } = part.functionCall;
        console.log(`🛠️ Tool Call Requested: ${name}(${JSON.stringify(args)})`);

        let toolResult: any;

        if (name === "listFiles") {
          toolResult = executeListFiles(args.dirPath);
        } else if (name === "readFile") {
          toolResult = executeReadFile(args.filePath);
        } else if (name === "writeFile") {
          toolResult = executeWriteFile(args.filePath, args.content);
        } else if (name === "runJest") {
          toolResult = executeRunJest();
        } else {
          toolResult = { error: `Unknown tool: ${name}` };
        }

        functionResponseParts.push({
          functionResponse: {
            name: name,
            response: toolResult
          }
        });
      }
    }

    if (hasToolCall) {
      contents.push({
        role: "user",
        parts: functionResponseParts
      });
    } else {
      console.log("\n🎉 Agent finished execution (No further tool calls requested).");
      break;
    }
  }
}

// 6. הרצה
const userPrompt = process.argv.slice(2).join(" ") || "Build ActiveWorkoutView component in src/components/ActiveWorkoutView.tsx and create Jest tests in src/components/__tests__/ActiveWorkoutView.test.tsx. Run Jest and ensure all tests pass.";

runAgent(userPrompt).catch((err) => {
  console.error("💥 Fatal Agent Error:", err);
  process.exit(1);
});