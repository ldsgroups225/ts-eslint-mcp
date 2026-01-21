#!/usr/bin/env node
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { readFile } from "fs/promises";
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema, ListResourcesRequestSchema, ReadResourceRequestSchema, } from "@modelcontextprotocol/sdk/types.js";
import { createStandardToolRegistry } from "./plugins/index.js";
export class ESLintMCPServer {
    server;
    toolRegistry;
    constructor() {
        this.server = new Server({
            name: "eslint-mcp",
            version: "0.1.0",
        }, {
            capabilities: {
                tools: {},
                resources: {},
            },
        });
        this.server.onerror = (error) => {
            console.error("[MCP Error]", error);
        };
        this.toolRegistry = createStandardToolRegistry({
            debug: !!process.env.ESLINT_MCP_DEBUG,
            getErrorHint: this.getErrorHint.bind(this),
        });
        this.setupHandlers();
    }
    setupHandlers() {
        this.server.setRequestHandler(ListToolsRequestSchema, async () => {
            const tools = this.toolRegistry.getTools();
            return { tools };
        });
        this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
            const { name, arguments: args } = request.params;
            return await this.toolRegistry.execute(name, args);
        });
        this.server.setRequestHandler(ListResourcesRequestSchema, async () => {
            return {
                resources: [
                    {
                        uri: "eslint://usage",
                        mimeType: "text/markdown",
                        name: "ESLint MCP Usage Guide",
                        description: "Complete guide for using the ESLint MCP server, including tool documentation and examples",
                    },
                ],
            };
        });
        this.server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
            if (request.params.uri === "eslint://usage") {
                const usageGuidePath = join(__dirname, "resources", "usage-guide.md");
                const usageGuide = await readFile(usageGuidePath, "utf-8");
                return {
                    contents: [
                        {
                            uri: "eslint://usage",
                            mimeType: "text/markdown",
                            text: usageGuide,
                        },
                    ],
                };
            }
            throw new Error(`Unknown resource: ${request.params.uri}`);
        });
    }
    getErrorHint(error) {
        if (error.includes("ENOENT") || error.includes("no such file")) {
            return "File or directory not found. Check that the path exists and is correct.";
        }
        if (error.includes("project root")) {
            return "Project root not set. Call set_project_root first with the absolute path to your project.";
        }
        if (error.includes("ESLint") && error.includes("not found")) {
            return "ESLint not found. Install it with: npm install --save-dev eslint";
        }
        if (error.includes("timeout")) {
            return "Operation timed out. Try running with a more specific target or increase timeout.";
        }
        return "An unexpected error occurred. Enable debug mode with ESLINT_MCP_DEBUG=true for more details.";
    }
    async run() {
        try {
            const transport = new StdioServerTransport();
            await this.server.connect(transport);
            if (process.env.ESLINT_MCP_DEBUG) {
                console.error("[MCP] ESLint MCP Server started successfully");
                console.error("[MCP] Version: 0.1.0");
                console.error("[MCP] Node version:", process.version);
            }
        }
        catch (error) {
            console.error("[MCP] Failed to start server:", error);
            process.exit(1);
        }
    }
}
async function main() {
    try {
        const server = new ESLintMCPServer();
        await server.run();
    }
    catch (error) {
        console.error("[MCP] Fatal error:", error);
        process.exit(1);
    }
}
process.on("SIGINT", async () => {
    await gracefulShutdown();
    process.exit(0);
});
process.on("SIGTERM", async () => {
    await gracefulShutdown();
    process.exit(0);
});
async function gracefulShutdown() {
    if (process.env.ESLINT_MCP_DEBUG) {
        console.error("[MCP] Shutting down gracefully...");
    }
}
// Run main() when this module is executed
const isMainModule = import.meta.url === `file://${process.argv[1]}` ||
    process.argv[1]?.endsWith('/eslint-mcp') ||
    process.argv[1]?.endsWith('\\eslint-mcp') ||
    process.argv[1]?.endsWith('/dist/index.js') ||
    process.argv[1]?.endsWith('\\dist\\index.js') ||
    process.argv[1]?.endsWith('/index.js') ||
    process.argv[1]?.endsWith('\\index.js') ||
    !process.argv[1];
if (isMainModule) {
    main().catch((error) => {
        console.error("[MCP] Unhandled error:", error);
        process.exit(1);
    });
}
//# sourceMappingURL=index.js.map