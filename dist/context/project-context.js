import { fileExists, isDirectory } from "../utils/file-utils.js";
import { join } from "path";
/**
 * Manages the project root context for the MCP server session
 * Ensures all tools operate on the correct repository
 */
class ProjectContextManager {
    projectRoot = null;
    isValidated = false;
    /**
     * Set the project root directory
     * @param absolutePath - Must be an absolute path to a valid project directory
     */
    async setProjectRoot(absolutePath) {
        if (!absolutePath.startsWith("/") && !absolutePath.match(/^[A-Z]:\\/)) {
            throw new Error("Project root must be an absolute path (starting with / on Unix or drive letter on Windows)");
        }
        if (!(await fileExists(absolutePath))) {
            throw new Error(`Directory does not exist: ${absolutePath}`);
        }
        if (!(await isDirectory(absolutePath))) {
            throw new Error(`Path is not a directory: ${absolutePath}`);
        }
        // Check for ESLint configuration files
        const hasEslintConfig = await this.hasEslintConfig(absolutePath);
        const hasPackageJson = await fileExists(join(absolutePath, "package.json"));
        if (!hasPackageJson && !hasEslintConfig) {
            throw new Error(`Directory does not appear to be a valid project (no package.json or ESLint config found): ${absolutePath}`);
        }
        this.projectRoot = absolutePath;
        this.isValidated = true;
    }
    /**
     * Check if directory has ESLint configuration
     */
    async hasEslintConfig(dirPath) {
        const configFiles = [
            "eslint.config.js",
            "eslint.config.mjs",
            "eslint.config.ts",
            ".eslintrc.js",
            ".eslintrc.mjs",
            ".eslintrc.cjs",
            ".eslintrc.json",
            ".eslintrc",
        ];
        for (const configFile of configFiles) {
            if (await fileExists(join(dirPath, configFile))) {
                return true;
            }
        }
        return false;
    }
    /**
     * Get the current project root
     * @throws Error if project root has not been set
     */
    getProjectRoot() {
        if (!this.projectRoot) {
            throw new Error("Project root has not been set. Please use the set_project_root tool first to specify which repository to work with.");
        }
        return this.projectRoot;
    }
    /**
     * Check if project root has been set
     */
    hasProjectRoot() {
        return this.projectRoot !== null && this.isValidated;
    }
    /**
     * Clear the project root (mainly for testing)
     */
    reset() {
        this.projectRoot = null;
        this.isValidated = false;
    }
    /**
     * Get project info for display
     */
    getProjectInfo() {
        if (!this.projectRoot) {
            return null;
        }
        const parts = this.projectRoot.split("/").filter(Boolean);
        const name = parts[parts.length - 1] || "unknown";
        return {
            path: this.projectRoot,
            name,
        };
    }
}
export const projectContext = new ProjectContextManager();
//# sourceMappingURL=project-context.js.map