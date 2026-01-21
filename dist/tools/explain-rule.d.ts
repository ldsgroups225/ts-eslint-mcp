import { Tool } from '@modelcontextprotocol/sdk/types.js';
import type { ExplainRuleResult } from '../types/config-types.js';
export declare const explainRuleTool: Tool;
export interface ExplainRuleArgs {
    ruleId: string;
}
export declare function handleExplainRule(args: ExplainRuleArgs): Promise<ExplainRuleResult>;
//# sourceMappingURL=explain-rule.d.ts.map