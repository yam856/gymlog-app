import * as fs from 'fs';
import * as path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });
dotenv.config();

const execAsync = promisify(exec);
const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.error('❌ Error: GEMINI_API_KEY is not defined in environment.');
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Tool Handlers
// ---------------------------------------------------------------------------
async function executeTool(name: string, args: any): Promise<any> {
  try {
    switch (name) {
      case 'readFile': {
        const fullPath = path.resolve(process.cwd(), args.filePath);
        if (!fs.existsSync(fullPath)) return { error: `File not found: ${args.filePath}` };
        return { content: fs.readFileSync(fullPath, 'utf-8') };
      }
      case 'writeFile': {
        const fullPath = path.resolve(process.cwd(), args.filePath);
        fs.mkdirSync(path.dirname(fullPath), { recursive: true });
        fs.writeFileSync(fullPath, args.content, 'utf-8');
        console.log(`  💾 [FS] Wrote file: ${args.filePath}`);
        return { success: true };
      }
      case 'listFiles': {
        const fullPath = path.resolve(process.cwd(), args.dirPath);
        if (!fs.existsSync(fullPath)) return { error: `Directory not found: ${args.dirPath}` };
        const entries = fs.readdirSync(fullPath, { withFileTypes: true });
        return {
          files: entries.map((e) => `${e.isDirectory() ? '[DIR] ' : ''}${e.name}`),
        };
      }
      case 'runCommand': {
        console.log(`  ⚡ [Exec] Running: ${args.command}...`);
        try {
          const { stdout, stderr } = await execAsync(args.command, {
            cwd: process.cwd(),
            maxBuffer: 1024 * 1024 * 10,
          });
          return { success: true, stdout, stderr };
        } catch (err: any) {
          return {
            success: false,
            exitCode: err.code,
            stdout: err.stdout,
            stderr: err.stderr,
            error: err.message,
          };
        }
      }
      default:
        return { error: `Unknown tool: ${name}` };
    }
  } catch (err: any) {
    return { error: err.message };
  }
}

// ---------------------------------------------------------------------------
// Agent Loop via REST API
// ---------------------------------------------------------------------------
const tools = [
  {
    function_declarations: [
      {
        name: 'readFile',
        description: 'Read the contents of a file.',
        parameters: {
          type: 'OBJECT',
          properties: {
            filePath: { type: 'STRING', description: 'Relative path to file' },
          },
          required: ['filePath'],
        },
      },
      {
        name: 'writeFile',
        description: 'Create or overwrite a file with given content.',
        parameters: {
          type: 'OBJECT',
          properties: {
            filePath: { type: 'STRING', description: 'Relative path to file' },
            content: { type: 'STRING', description: 'File content' },
          },
          required: ['filePath', 'content'],
        },
      },
      {
        name: 'listFiles',
        description: 'List files and directories.',
        parameters: {
          type: 'OBJECT',
          properties: {
            dirPath: { type: 'STRING', description: 'Relative directory path' },
          },
          required: ['dirPath'],
        },
      },
      {
        name: 'runCommand',
        description: 'Run shell commands like npm run build, npx prisma db push, etc.',
        parameters: {
          type: 'OBJECT',
          properties: {
            command: { type: 'STRING', description: 'Shell command' },
          },
          required: ['command'],
        },
      },
    ],
  },
];

async function callGemini(contents: any[], retries = 3): Promise<any> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${apiKey}`;
  
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents,
          tools,
          systemInstruction: {
            parts: [
              {
                text: 'You are an autonomous senior fullstack engineer. Implement features, build UI, and ALWAYS use runCommand to test `npm run build` until it compiles with 0 errors before finishing.',
              },
            ],
          },
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Gemini API Error [${response.status}]: ${errorText}`);
      }

      return await response.json();
    } catch (err: any) {
      console.warn(`  ⚠️ Attempt ${attempt} failed: ${err.message}. Retrying...`);
      if (attempt === retries) throw err;
      await new Promise((res) => setTimeout(res, 2000 * attempt));
    }
  }
}

async function runAgent(prompt: string) {
  console.log(`🚀 Starting Robust REST Agent with Prompt:\n"${prompt}"\n`);

  const contents: any[] = [
    {
      role: 'user',
      parts: [{ text: prompt }],
    },
  ];

  for (let iteration = 1; iteration <= 60; iteration++) {
    console.log(`--- Iteration ${iteration}/30 ---`);

    const result = await callGemini(contents);
    const candidate = result.candidates?.[0]?.content;

    if (!candidate) {
      console.log('❌ No response from Gemini.');
      break;
    }

    contents.push(candidate);

    const functionCalls = candidate.parts?.filter((p: any) => p.functionCall);

    if (!functionCalls || functionCalls.length === 0) {
      const textParts = candidate.parts?.filter((p: any) => p.text).map((p: any) => p.text).join('\n');
      console.log(`\n🤖 Agent Response:\n${textParts}\n`);
      console.log('🎉 Task finished successfully!');
      break;
    }

    const toolResponseParts: any[] = [];
    for (const part of functionCalls) {
      const call = part.functionCall;
      console.log(`🛠️ Tool Call: ${call.name}(${JSON.stringify(call.args)})`);
      const output = await executeTool(call.name, call.args);
      toolResponseParts.push({
        functionResponse: {
          name: call.name,
          response: { result: output },
        },
      });
    }

    contents.push({
      role: 'user',
      parts: toolResponseParts,
    });
  }
}

const promptArg = process.argv.slice(2).join(' ') || 'Fix build and UI';
runAgent(promptArg);