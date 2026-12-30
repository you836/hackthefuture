import type {
  AnalysisResponse,
  ClarificationQuestion,
  ModelOption,
  RequirementItem,
} from '../types/brief';

export const DEFAULT_MODELS: ModelOption[] = [
  {
    id: 'llama-3.3-70b-versatile',
    name: 'Llama 3.3 70B',
    provider: 'Groq',
    badge: 'Recommended',
    description: 'Best overall accuracy for nuanced requirement analysis',
  },
  {
    id: 'llama-3.1-8b-instant',
    name: 'Llama 3.1 8B Instant',
    provider: 'Groq',
    badge: 'Fastest',
    description: 'Ultra-low latency for quick intake reviews',
  },
  {
    id: 'meta-llama/llama-4-scout-17b-16e-instruct',
    name: 'Llama 4 Scout 17B',
    provider: 'Groq',
    badge: 'New',
    description: 'Next-generation balanced speed and reasoning',
  },
  {
    id: 'qwen/qwen3-32b',
    name: 'Qwen 3 32B',
    provider: 'Groq',
    badge: 'Structured',
    description: 'Strong JSON extraction and technical scoping',
  },
  {
    id: 'local-fallback',
    name: 'Local Engine',
    provider: 'Offline',
    badge: 'No API',
    description: 'Deterministic rule-based analyzer (works offline)',
  },
];

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

export async function fetchAvailableModels(): Promise<{
  models: ModelOption[];
  defaultModel: string;
  groqConfigured: boolean;
}> {
  try {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 3500);
    const res = await fetch(`${API_BASE}/api/models`, { signal: controller.signal });
    window.clearTimeout(timeoutId);
    if (res.ok) {
      const data = (await res.json()) as {
        models?: ModelOption[];
        default_model?: string;
        groq_configured?: boolean;
      };
      return {
        models: data.models && data.models.length > 0 ? data.models : DEFAULT_MODELS,
        defaultModel: data.default_model || 'llama-3.3-70b-versatile',
        groqConfigured: Boolean(data.groq_configured),
      };
    }
  } catch {
    // Backend not running locally; return default options
  }
  return {
    models: DEFAULT_MODELS,
    defaultModel: 'llama-3.3-70b-versatile',
    groqConfigured: false,
  };
}

function matchFirst(text: string, patterns: RegExp[]): string {
  for (const pat of patterns) {
    const m = text.match(pat);
    if (m && m[0]) return m[0];
  }
  return '';
}

export function validateInputRequest(raw: string): string | null {
  const cleaned = raw.trim();
  if (!cleaned) return 'Please paste a client project request before analyzing.';
  if (cleaned.length < 10) {
    return 'Please enter at least 10 characters so BriefReady can extract requirements.';
  }
  if (cleaned.length > 5000) {
    return 'Project request exceeds the 5,000-character limit.';
  }
  if (!/[a-zA-Z0-9]/.test(cleaned)) {
    return 'Project request appears malformed. Please paste a readable client message.';
  }
  return null;
}

export function analyzeLocally(rawInput: string): AnalysisResponse {
  const raw = rawInput.trim();
  const confirmed: RequirementItem[] = [];
  const unclear: RequirementItem[] = [];
  const missing: RequirementItem[] = [];
  const deliverables: string[] = [];
  const questions: ClarificationQuestion[] = [];

  const projectTypes: Array<[RegExp, string, string]> = [
    [/\be-?commerce\s+(?:website|web\s*app|store|platform|site)\b/i, 'E-commerce website', 'Build the core e-commerce storefront'],
    [/\b(?:android|ios|mobile)\s+(?:app|application)\b/i, 'Mobile application', 'Build the core mobile application'],
    [/\b(?:saas\s+(?:platform|app|application)|web\s+application|web\s+app)\b/i, 'Web application', 'Build the core web application'],
    [/\bportfolio\s+(?:website|site)\b/i, 'Portfolio website', 'Build the portfolio website'],
    [/\blanding\s+page\b/i, 'Landing page', 'Build the landing page'],
    [/\b(?:dashboard|admin\s+panel|portal)\b/i, 'Dashboard / Portal', 'Build the dashboard interface'],
    [/\b(?:website|web\s*site|site)\b/i, 'Website', 'Build the core website'],
  ];

  let projectTypeLabel = 'To be confirmed';
  for (const [pat, label, deliv] of projectTypes) {
    const quote = matchFirst(raw, [pat]);
    if (quote) {
      projectTypeLabel = label;
      confirmed.push({
        item: `Project type: ${label}`,
        evidence: quote,
        explanation: `The client explicitly requested a ${label.toLowerCase()}.`,
      });
      deliverables.push(deliv);
      break;
    }
  }

  const featureChecks: Array<[RegExp, string, string, string, string]> = [
    [
      /\b(?:payment\s+integration|online\s+payments?|stripe|paypal|razorpay|checkout)\b/i,
      'Payment integration',
      'The project needs payment processing.',
      'Set up payment integration',
      'Which payment provider (e.g., Stripe, Razorpay, PayPal) and checkout flow do you need?',
    ],
    [
      /\b(?:user\s+login|authentication|sign\s*-?\s*up|user\s+accounts?)\b/i,
      'User authentication',
      'Users need to sign in or have accounts.',
      'Implement user login and account access',
      'What login methods (email/password, Google, OTP) and user roles are needed?',
    ],
    [
      /\b(?:admin\s+dashboard|admin\s+panel|cms)\b/i,
      'Admin / CMS panel',
      'An admin interface is requested to manage content or data.',
      'Create the admin management interface',
      'What should admins be able to add, edit, or manage?',
    ],
    [
      /\b(?:booking|appointment\s+scheduling)\b/i,
      'Booking functionality',
      'Users should be able to book or schedule appointments.',
      'Build the booking flow',
      'What booking rules, time slots, or calendar integrations are needed?',
    ],
    [
      /\b(?:mobile\s+responsive|responsive\s+design)\b/i,
      'Mobile responsive layout',
      'The layout must work well on mobile devices.',
      'Make the interface responsive on mobile and desktop',
      '',
    ],
  ];

  const confirmedFeatures: string[] = [];
  for (const [pat, title, expl, deliv, qText] of featureChecks) {
    const quote = matchFirst(raw, [pat]);
    if (quote) {
      confirmed.push({ item: title, evidence: quote, explanation: expl });
      deliverables.push(deliv);
      confirmedFeatures.push(title);
      if (qText && !/\b(?:stripe|paypal|razorpay)\b/i.test(quote)) {
        unclear.push({
          item: `${title} details`,
          evidence: quote,
          explanation: `The request mentions "${quote}" without specifying the provider or exact workflow.`,
        });
        questions.push({ question: qText, priority: 'High' });
      }
    }
  }

  const vagueChecks: Array<[RegExp, string, string, string, 'High' | 'Medium' | 'Low']> = [
    [
      /\b(?:modern|sleek|clean|nice|professional|aesthetic)\b/i,
      'Visual design style',
      'Subjective style wording that needs visual references or brand guidelines.',
      'Could you share 2–3 reference examples that match the look and feel you want?',
      'Medium',
    ],
    [
      /\b(?:quickly|asap|fast|urgent|soon)\b/i,
      'Target deadline',
      'Signals urgency without giving an actual calendar date.',
      'What is your exact target launch date?',
      'High',
    ],
    [
      /\b(?:within\s+(?:a\s+few|\d+|one|two|three|four)\s+(?:days?|weeks?|months?))\b/i,
      'Timeline start and milestones',
      'Gives a duration without saying when work starts or what milestones apply.',
      'When should the timeline start, and are there any fixed launch dates?',
      'High',
    ],
    [
      /\b(?:simple|basic|user[- ]friendly|easy\s+to\s+use)\b/i,
      'Scope complexity',
      'Subjective wording that can hide important user flows or features.',
      'Which core user actions are must-haves for the first version?',
      'Medium',
    ],
  ];

  let hasTimeline = false;
  for (const [pat, title, expl, qText, prio] of vagueChecks) {
    const quote = matchFirst(raw, [pat]);
    if (quote) {
      if (title.toLowerCase().includes('deadline') || title.toLowerCase().includes('timeline')) {
        hasTimeline = true;
      }
      unclear.push({ item: title, evidence: quote, explanation: expl });
      questions.push({ question: qText, priority: prio });
    }
  }

  if (!/\b\d+\s*(?:pages?|screens?|views?)\b/i.test(raw)) {
    missing.push({
      item: 'Pages or screens required',
      evidence: 'Not mentioned in request',
      explanation: 'The exact number and list of pages or screens is needed to estimate scope.',
    });
    questions.push({
      question: 'How many pages or screens do you need, and what should each one include?',
      priority: 'High',
    });
  }

  if (!/\b(?:copy|content|images?|logo|brand\s+assets?|figma)\b/i.test(raw)) {
    missing.push({
      item: 'Content and brand assets',
      evidence: 'Not mentioned in request',
      explanation: 'It is unclear who will provide the text, images, logo, and brand assets.',
    });
    questions.push({
      question: 'Will you provide the written copy, images, and brand assets?',
      priority: 'High',
    });
  }

  if (!hasTimeline) {
    missing.push({
      item: 'Timeline and deadline',
      evidence: 'Not mentioned in request',
      explanation: 'No target launch date or delivery schedule was provided.',
    });
    questions.push({
      question: 'What is your target launch date or preferred timeline?',
      priority: 'High',
    });
  }

  if (!/\b(?:budget|\$|₹|€|£)\b/i.test(raw)) {
    missing.push({
      item: 'Budget range',
      evidence: 'Not mentioned in request',
      explanation: 'Knowing the approximate budget helps align scope and priorities.',
    });
    questions.push({
      question: 'Do you have an approximate budget range in mind for this project?',
      priority: 'Medium',
    });
  }

  const confirmedLines =
    confirmed.length > 0
      ? confirmed.map((c) => `- ${c.item} ("${c.evidence}")`).join('\n')
      : 'To be confirmed';
  const featuresLines =
    confirmedFeatures.length > 0
      ? confirmedFeatures.map((f) => `- ${f}`).join('\n')
      : 'To be confirmed';
  const pendingLines =
    missing.length > 0 ? missing.map((m) => `- ${m.item}`).join('\n') : 'None';

  const project_brief = [
    'Project Overview',
    projectTypeLabel,
    '',
    'Project Type',
    projectTypeLabel,
    '',
    'Confirmed Requirements',
    confirmedLines,
    '',
    'Features',
    featuresLines,
    '',
    'Timeline',
    'To be confirmed',
    '',
    'Technical Requirements',
    'To be confirmed',
    '',
    'Pending Decisions',
    pendingLines,
  ].join('\n');

  const rank = { High: 0, Medium: 1, Low: 2 };
  questions.sort((a, b) => rank[a.priority] - rank[b.priority]);

  return {
    original_request: raw,
    engine_used: 'Local Engine',
    confirmed,
    unclear,
    missing,
    project_brief,
    deliverables,
    questions,
  };
}

export async function analyzeClientRequest(
  rawRequest: string,
  model?: string
): Promise<AnalysisResponse> {
  const validationError = validateInputRequest(rawRequest);
  if (validationError) {
    throw new Error(validationError);
  }

  if (model === 'local-fallback') {
    return analyzeLocally(rawRequest);
  }

  try {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 30000);
    const response = await fetch(`${API_BASE}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ raw_request: rawRequest.trim(), model }),
      signal: controller.signal,
    });
    window.clearTimeout(timeoutId);

    if (response.ok) {
      return (await response.json()) as AnalysisResponse;
    }

    if (response.status === 422) {
      const errBody = (await response.json()) as { detail?: string | Array<{ msg?: string }> };
      const msg =
        typeof errBody.detail === 'string'
          ? errBody.detail
          : errBody.detail?.[0]?.msg || 'Invalid request input.';
      throw new Error(msg);
    }
  } catch (err) {
    if (
      err instanceof Error &&
      err.message &&
      !err.message.includes('fetch') &&
      err.name !== 'AbortError'
    ) {
      throw err;
    }
  }

  return analyzeLocally(rawRequest);
}
