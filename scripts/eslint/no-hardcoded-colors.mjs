/**
 * Custom ESLint rule: forbid hard-coded colors in UI code.
 *
 * UI must use design-system tokens from src/app/globals.css instead of raw
 * hex/rgb/hsl values. See .opencode/skills/design-system-slicing/SKILL.md.
 */

const HARDCODED_COLOR =
  /#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(|\[(?:red|green|blue|yellow|orange|purple|pink|gray|grey|black|white|transparent)\]/i;

function reportLiteral(context, node, source) {
  if (typeof source !== 'string' || !HARDCODED_COLOR.test(source)) return;

  context.report({
    node,
    messageId: 'hardcodedColor',
    data: { value: source.match(HARDCODED_COLOR)[0] },
  });
}

function checkAttribute(context, node) {
  const name = node.name?.name;
  if (name !== 'className' && name !== 'style') return;

  const value = node.value;
  if (!value) return;

  if (value.type === 'Literal') {
    reportLiteral(context, value, value.value);
    return;
  }

  if (value.type === 'JSXExpressionContainer') {
    const expression = value.expression;
    if (expression.type === 'Literal') {
      reportLiteral(context, expression, expression.value);
    } else if (expression.type === 'TemplateLiteral') {
      for (const quasi of expression.quasis) {
        reportLiteral(context, quasi, quasi.value.raw);
      }
    }
  }
}

const rule = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow hard-coded colors in UI code; use design-system tokens instead.',
    },
    schema: [],
    messages: {
      hardcodedColor:
        'Hard-coded color "{{value}}" is not allowed. Use a token from src/app/globals.css (e.g. text-foreground, bg-card, border-map-border). Add a new token to globals.css first if one is missing.',
    },
  },
  create(context) {
    return {
      JSXAttribute(node) {
        checkAttribute(context, node);
      },
    };
  },
};

export default rule;
