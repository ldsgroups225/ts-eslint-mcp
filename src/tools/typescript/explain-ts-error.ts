import { Tool } from '@modelcontextprotocol/sdk/types.js';

export const explainTsErrorTool: Tool = {
  name: 'explain_ts_error',
  description: 'Get a detailed explanation and fix suggestions for a specific TypeScript error code. Helps AI understand and fix TypeScript compilation errors.',
  inputSchema: {
    type: 'object',
    properties: {
      code: {
        type: 'string',
        description: 'The TypeScript error code (e.g., "2322" or "TS2322")'
      }
    },
    required: ['code']
  }
};

export interface ExplainTsErrorArgs {
  code: string;
}

export interface ExplainTsErrorResult {
  success: boolean;
  code: string;
  description: string;
  category: string;
  documentationUrl?: string;
  message: string;
}

// Common TypeScript error code explanations
const TS_ERROR_EXPLANATIONS: Record<string, { description: string; category: string; url?: string }> = {
  'TS2322': {
    description: 'Type "A" is not assignable to type "B". The types are incompatible. This often happens when trying to assign a more specific type to a less specific type, or when types have different shapes.',
    category: 'Type Compatibility',
    url: 'https://www.typescriptlang.org/docs/handbook/type-compatibility.html'
  },
  'TS2345': {
    description: 'Argument of type "A" is not assignable to parameter of type "B". The argument doesn\'t match what the function expects.',
    category: 'Function Parameters',
    url: 'https://www.typescriptlang.org/docs/handbook/functions.html#parameter-testing'
  },
  'TS7016': {
    description: 'Could not find declaration file for module "X". TypeScript cannot find the type definitions for this module. Install the corresponding @types package.',
    category: 'Module Resolution',
    url: 'https://www.typescriptlang.org/docs/handbook/declaration-files/introduction.html'
  },
  'TS7006': {
    description: 'Parameter "X" implicitly has an "any" type. TypeScript cannot infer the type. Provide an explicit type annotation.',
    category: 'Type Inference',
    url: 'https://www.typescriptlang.org/docs/handbook/type-inference.html'
  },
  'TS2538': {
    description: 'Type "undefined" cannot be used as an index key. You\'re trying to use undefined as a property key, which is not allowed.',
    category: 'Type Safety',
    url: 'https://www.typescriptlang.org/docs/handbook/release-notes/typescript-2-0.html#strict-null-checks'
  },
  'TS2532': {
    description: 'Object is possibly "undefined". You\'re accessing a property on an object that might be undefined. Use optional chaining (?.) or nullish coalescing (??).',
    category: 'Null Checking',
    url: 'https://www.typescriptlang.org/docs/handbook/release-notes/typescript-2-0.html#strict-null-checks'
  },
  'TS2554': {
    description: 'Expected argument of type "A", but got "B". The function call has the wrong number or types of arguments.',
    category: 'Function Calls',
    url: 'https://www.typescriptlang.org/docs/handbook/functions.html'
  },
  'TS2341': {
    description: 'Property "X" is private and only accessible within class "Y". Private properties cannot be accessed from outside the class.',
    category: 'Access Control',
    url: 'https://www.typescriptlang.org/docs/handbook/classes.html#private-modifiers'
  },
  'TS2411': {
    description: 'Property "X" of interface "A" is missing in type "B". The object doesn\'t have all required properties of the interface.',
    category: 'Object Types',
    url: 'https://www.typescriptlang.org/docs/handbook/interfaces.html'
  },
  'TS2420': {
    description: 'Missing property "X" in type "Y". The object is missing a required property.',
    category: 'Object Types',
    url: 'https://www.typescriptlang.org/docs/handbook/interfaces.html'
  },
  'TS7053': {
    description: 'Element implicitly has an "any" type because expression of type "X" can\'t be used to index type "Y". The index type is not compatible with the object\'s keys.',
    category: 'Index Signatures',
    url: 'https://www.typescriptlang.org/docs/handbook/interfaces.html#index-signatures'
  },
  'TS2352': {
    description: 'Type "X" has no signatures for which the type predicate "Y" holds. A type guard function is returning the wrong type predicate.',
    category: 'Type Guards',
    url: 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html#using-type-predicates'
  },
  'TS2571': {
    description: 'Object is of type "unknown". You need to narrow the type before accessing its properties.',
    category: 'Type Narrowing',
    url: 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html'
  },
  'TS18048': {
    description: 'Variable "X" is used before being declared. Variables are not hoisted in the same way as function declarations.',
    category: 'Declaration Order',
    url: 'https://www.typescriptlang.org/docs/handbook/release-notes/typescript-2-0.html#using---downleveliteration'
  },
  'TS1323': {
    description: 'Generic hero string literal type, expected symbol, number, or template literal. The switch case types don\'t match the discriminator.',
    category: 'Discriminated Unions',
    url: 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html#discriminated-unions'
  },
  'TS1109': {
    description: 'Expression is always of type "Y". The condition is always true or false based on type narrowing.',
    category: 'Type Narrowing',
    url: 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html'
  },
  'TS2769': {
    description: 'ObjectLiteral may only specify known properties. The object literal has extra properties that are not in the type definition.',
    category: 'Object Types',
    url: 'https://www.typescriptlang.org/docs/handbook/interfaces.html#excess-property-checks'
  },
  'TS2555': {
    description: 'Array spread at position X uses "0" and "1" elements. The array has fewer elements than expected.',
    category: 'Arrays',
    url: 'https://www.typescriptlang.org/docs/handbook/basic-types.html#array'
  },
  'TS2488': {
    description: 'Type "X" must have a Symbol.iterator method before it can be iterated. The object is not iterable. Add Symbol.iterator or use Array.from().',
    category: 'Iterables',
    url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Iteration_protocols'
  },
  'TS2709': {
    description: "Cannot use 'new' with an expression whose type lacks a construct signature. The class or constructor function is not properly exported or imported.",
    category: 'Classes',
    url: 'https://www.typescriptlang.org/docs/handbook/classes.html'
  }
};

/**
 * Generate documentation URL for unknown TypeScript error codes
 */
function guessDocumentationUrl(code: string): string {
  const normalizedCode = code.replace('TS', '');
  return `https://www.typescriptlang.org/docs/handbook/error-names.html#error-${normalizedCode}`;
}

export async function handleExplainTsError(args: ExplainTsErrorArgs): Promise<ExplainTsErrorResult> {
  const code = args.code.startsWith('TS') ? args.code : `TS${args.code}`;
  const explanation = TS_ERROR_EXPLANATIONS[code];

  if (explanation) {
    return {
      success: true,
      code,
      description: explanation.description,
      category: explanation.category,
      documentationUrl: explanation.url,
      message: `TypeScript Error: ${code}\nCategory: ${explanation.category}\n\n${explanation.description}\n\nDocumentation: ${explanation.url}`
    };
  }

  // Generic explanation for unknown codes
  const guessedUrl = guessDocumentationUrl(code);
  return {
    success: true,
    code,
    description: `Unknown TypeScript error code: ${code}`,
    category: 'Unknown',
    documentationUrl: guessedUrl,
    message: `TypeScript Error: ${code}\n\nThis error code is not in the common errors database.\n\nPossible resources:\n- TypeScript Error Reference: ${guessedUrl}\n- Search online for "TypeScript ${code} error" for specific examples and fixes.\n\nCommon fixes:\n1. Check for typos in types or variable names\n2. Ensure proper type annotations\n3. Use type narrowing for union types\n4. Install missing @types packages`
  };
}
