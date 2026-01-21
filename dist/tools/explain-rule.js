export const explainRuleTool = {
    name: 'explain_rule',
    description: 'Get an explanation for an ESLint rule. Helps LLMs understand why a rule exists and how to fix violations. Returns rule documentation and best practice information.',
    inputSchema: {
        type: 'object',
        properties: {
            ruleId: {
                type: 'string',
                description: 'The ESLint rule ID (e.g., "@typescript-eslint/no-explicit-any", "no-unused-vars")'
            }
        },
        required: ['ruleId']
    }
};
// Common ESLint rule explanations
const RULE_EXPLANATIONS = {
    '@typescript-eslint/no-explicit-any': {
        description: 'Disallows use of the "any" type which reduces TypeScript type safety benefits.',
        category: 'TypeScript',
        url: 'https://typescript-eslint.io/rules/no-explicit-any'
    },
    '@typescript-eslint/no-unused-vars': {
        description: 'Disallows unused variables, functions, or imports to keep code clean.',
        category: 'TypeScript',
        url: 'https://typescript-eslint.io/rules/no-unused-vars'
    },
    '@typescript-eslint/explicit-function-return-type': {
        description: 'Requires explicit return types on functions for better type safety and documentation.',
        category: 'TypeScript',
        url: 'https://typescript-eslint.io/rules/explicit-function-return-type'
    },
    '@typescript-eslint/no-unused-expressions': {
        description: 'Disallows unused expressions that have no effect on the state of the program.',
        category: 'TypeScript',
        url: 'https://typescript-eslint.io/rules/no-unused-expressions'
    },
    '@typescript-eslint/consistent-type-imports': {
        description: 'Enforces consistent usage of type imports for better tree-shaking.',
        category: 'TypeScript',
        url: 'https://typescript-eslint.io/rules/consistent-type-imports'
    },
    '@typescript-eslint/ban-ts-comment': {
        description: 'Bans @ts-ignore, @ts-check, and other TypeScript comment directives.',
        category: 'TypeScript',
        url: 'https://typescript-eslint.io/rules/ban-ts-comment'
    },
    'no-unused-vars': {
        description: 'Disallows unused variables, functions, or imports to keep code clean.',
        category: 'Best Practices',
        url: 'https://eslint.org/docs/latest/rules/no-unused-vars'
    },
    'no-console': {
        description: 'Disallows the use of console methods in production code.',
        category: 'Best Practices',
        url: 'https://eslint.org/docs/latest/rules/no-console'
    },
    'eqeqeq': {
        description: 'Requires the use of === and !== instead of == and != for strict equality.',
        category: 'Best Practices',
        url: 'https://eslint.org/docs/latest/rules/eqeqeq'
    },
    'semi': {
        description: 'Enforces consistent use of semicolons at the end of statements.',
        category: 'Stylistic',
        url: 'https://eslint.org/docs/latest/rules/semi'
    },
    'quotes': {
        description: 'Enforces consistent use of single or double quotes.',
        category: 'Stylistic',
        url: 'https://eslint.org/docs/latest/rules/quotes'
    },
    'indent': {
        description: 'Enforces consistent indentation using tabs or spaces.',
        category: 'Stylistic',
        url: 'https://eslint.org/docs/latest/rules/indent'
    },
    'comma-dangle': {
        description: 'Enforces trailing commas in objects, arrays, and function parameters.',
        category: 'Stylistic',
        url: 'https://eslint.org/docs/latest/rules/comma-dangle'
    },
    'object-curly-spacing': {
        description: 'Enforces consistent spacing inside curly braces.',
        category: 'Stylistic',
        url: 'https://eslint.org/docs/latest/rules/object-curly-spacing'
    },
    'import/order': {
        description: 'Enforces a specific order for import statements.',
        category: 'ES Modules',
        url: 'https://github.com/import-js/eslint-plugin-import/blob/main/docs/rules/order.md'
    },
    'unused-imports/no-unused-imports': {
        description: 'Removes unused import statements.',
        category: 'Best Practices',
        url: 'https://github.com/sweepline/eslint-plugin-unused-imports/blob/master/README.md'
    }
};
/**
 * Generate likely documentation URLs for unknown rules based on naming conventions.
 */
function guessDocumentationUrl(ruleId) {
    // Handle scoped plugins (e.g., @typescript-eslint/, eslint-plugin-*, etc.)
    const pluginMapping = {
        '@typescript-eslint/': 'https://typescript-eslint.io/rules/',
        'react/': 'https://github.com/jsx-eslint/eslint-plugin-react/blob/master/docs/rules/',
        'jsx-a11y/': 'https://github.com/jsx-eslint/eslint-plugin-jsx-a11y/blob/main/docs/rules/',
        '@next/next/': 'https://nextjs.org/docs/app/api-reference/rules/',
        'vitest/': 'https://vitest.dev/api/rules/',
        'unicorn/': 'https://github.com/sindresorhus/eslint-plugin-unicorn/blob/main/docs/rules/',
        'antfu/': 'https://github.com/antfu/eslint-config/blob/main/docs/rules/',
        'promise/': 'https://github.com/then/promise/blob/master/docs/rules.md',
        'node/': 'https://github.com/mysticatea/eslint-plugin-node/blob/master/docs/rules/',
        '@node/': 'https://github.com/mysticatea/eslint-plugin-node/blob/master/docs/rules/',
    };
    for (const [prefix, baseUrl] of Object.entries(pluginMapping)) {
        if (ruleId.startsWith(prefix)) {
            const ruleName = ruleId.slice(prefix.length);
            return `${baseUrl}${ruleName}.md`;
        }
    }
    // Handle non-scoped eslint-plugin-* conventions
    const pluginMatch = ruleId.match(/^eslint-plugin-([^/]+)\/(.+)$/);
    if (pluginMatch) {
        const [, pluginName, ruleName] = pluginMatch;
        return `https://github.com/${pluginName.replace('eslint-plugin-', '')}/eslint-plugin-${pluginName.replace('eslint-plugin-', '')}/blob/master/docs/rules/${ruleName}.md`;
    }
    // Handle core ESLint rules (fallback to official docs)
    if (!ruleId.includes('/')) {
        return `https://eslint.org/docs/latest/rules/${ruleId}`;
    }
    return undefined;
}
/**
 * Generate a helpful suggestion message for unknown rules.
 */
function generateUnknownRuleSuggestion(ruleId) {
    const guessedUrl = guessDocumentationUrl(ruleId);
    let message = `Rule: ${ruleId}\n\n`;
    message += `This rule is not in the common rules database. It may be:\n`;
    message += `- A custom rule defined in your ESLint config\n`;
    message += `- A rule from a plugin (e.g., vue, react, unicorn, antfu)\n`;
    message += `- A recently added ESLint rule\n\n`;
    if (guessedUrl) {
        message += `Possible documentation URL:\n${guessedUrl}\n\n`;
    }
    message += `To fix violations, refer to your ESLint configuration or the rule documentation.`;
    return message;
}
export async function handleExplainRule(args) {
    const ruleId = args.ruleId;
    const explanation = RULE_EXPLANATIONS[ruleId];
    if (explanation) {
        return {
            success: true,
            ruleId,
            description: explanation.description,
            documentationUrl: explanation.url,
            category: explanation.category,
            message: `Rule: ${ruleId}\nCategory: ${explanation.category}\n\n${explanation.description}\n\nDocumentation: ${explanation.url || 'See ESLint documentation'}`
        };
    }
    // Generic explanation for unknown rules with heuristic URL guessing
    const guessedUrl = guessDocumentationUrl(ruleId);
    return {
        success: true,
        ruleId,
        description: `Custom or unknown rule: ${ruleId}`,
        documentationUrl: guessedUrl,
        category: 'Unknown',
        message: generateUnknownRuleSuggestion(ruleId)
    };
}
//# sourceMappingURL=explain-rule.js.map