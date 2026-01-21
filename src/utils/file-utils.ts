import { promises as fs } from "fs";

/**
 * Check if a file exists
 */
export async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

/**
 * Check if a path is a directory
 */
export async function isDirectory(filePath: string): Promise<boolean> {
  try {
    const stats = await fs.stat(filePath);
    return stats.isDirectory();
  } catch {
    return false;
  }
}

/**
 * Read file content
 */
export async function readFileContent(filePath: string): Promise<string> {
  return fs.readFile(filePath, "utf-8");
}

/**
 * Recursively find files matching patterns
 */
export async function findFiles(
  dir: string,
  patterns: string[],
  excludePatterns: string[] = [],
  maxDepth: number = 10,
  currentDepth: number = 0
): Promise<string[]> {
  if (currentDepth > maxDepth) {
    return [];
  }

  const results: string[] = [];

  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = `${dir}/${entry.name}`;

      // Check if path should be excluded
      const shouldExclude = excludePatterns.some((pattern) => {
        if (pattern.endsWith("/")) {
          return entry.isDirectory() && entry.name === pattern.slice(0, -1);
        }
        return entry.name.includes(pattern);
      });

      if (shouldExclude) {
        continue;
      }

      if (entry.isDirectory()) {
        const subResults = await findFiles(
          fullPath,
          patterns,
          excludePatterns,
          maxDepth,
          currentDepth + 1
        );
        results.push(...subResults);
      } else if (entry.isFile()) {
        for (const pattern of patterns) {
          if (matchPattern(pattern, entry.name)) {
            results.push(fullPath);
            break;
          }
        }
      }
    }
  } catch {
    // Directory read failed, return empty results
  }

  return results;
}

/**
 * Simple pattern matching (supports * wildcards)
 */
function matchPattern(pattern: string, filename: string): boolean {
  const regexPattern = pattern
    .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
    .replace(/\*\*/g, ".*")
    .replace(/\*/g, "[^/]*");

  const regex = new RegExp(`^${regexPattern}$`);
  return regex.test(filename);
}
