import { callOpenRouter } from './openRouterService.js';

/**
 * Local heuristic prioritization fallback when OpenRouter API is unavailable or unconfigured.
 * Respects locked priorities and ranks within each category independently.
 */
export function heuristicPrioritize(items, categories, targetCategoryId = null) {
  const catMap = new Map(categories.map((c) => [c.id, c]));
  const activeItems = items.filter(
    (item) =>
      item.status !== 'completed' &&
      item.status !== 'archived' &&
      (!targetCategoryId || item.categoryId === targetCategoryId)
  );

  const grouped = new Map();
  activeItems.forEach((item) => {
    const list = grouped.get(item.categoryId) || [];
    list.push(item);
    grouped.set(item.categoryId, list);
  });

  const updates = [];
  const now = Date.now();

  grouped.forEach((catItems, catId) => {
    const cat = catMap.get(catId);
    const scored = catItems.map((item) => {
      const ratingScore = (Number(item.personalRating) || 3) * 18;
      const ageDays = Math.max(0, (now - new Date(item.createdAt).getTime()) / 86400000);
      const neglectedBonus = ageDays > 21 ? Math.min(20, ageDays * 0.4) : 0;

      let urgencyBonus = 0;
      let isNeglected = ageDays > 25;
      if (item.targetDate) {
        const daysLeft = (new Date(item.targetDate).getTime() - now) / 86400000;
        if (daysLeft < 0) {
          urgencyBonus = 30;
          isNeglected = true;
        } else if (daysLeft <= 14) {
          urgencyBonus = 24;
        } else if (daysLeft <= 45) {
          urgencyBonus = 12;
        }
      }

      const difficultyWeight =
        item.difficulty === 'Easy' ? 10 : item.difficulty === 'Moderate' ? 6 : item.difficulty === 'Challenging' ? 3 : 1;

      const score = item.priorityLocked
        ? 1000 - (Number(item.priority) || 1) * 10
        : ratingScore + urgencyBonus + neglectedBonus + difficultyWeight;

      return { item, score, isNeglected, ageDays };
    });

    scored.sort((a, b) => b.score - a.score);

    scored.forEach((entry, index) => {
      const rank = entry.item.priorityLocked ? entry.item.priority || index + 1 : index + 1;
      const reasons = [];
      if (entry.item.priorityLocked) reasons.push('Priority locked by user');
      if (entry.item.personalRating >= 4) reasons.push(`High importance (${entry.item.personalRating}/5)`);
      if (entry.item.targetDate) reasons.push(`Target date ${entry.item.targetDate}`);
      if (entry.isNeglected) reasons.push('Needs attention (aging/overdue)');
      if (reasons.length === 0) reasons.push(`Balanced effort in ${cat?.name || 'category'}`);

      updates.push({
        itemId: entry.item.id,
        categoryId: catId,
        rank,
        reasoning: reasons.join(' • '),
        nextAction:
          entry.item.subtasks?.find((s) => !s.completed)?.title ||
          `Schedule dedicated time for "${entry.item.title}"`,
        effort: `${entry.item.difficulty || 'Moderate'} • ${entry.item.estimatedDuration || 'Flexible'}`,
        isNeglected: entry.isNeglected,
      });
    });
  });

  return {
    source: 'local-heuristic',
    updates,
  };
}

export async function runAIPrioritization({ aiConfig, items, categories, targetCategoryId = null }) {
  const activeItems = items.filter(
    (item) =>
      item.status !== 'completed' &&
      item.status !== 'archived' &&
      (!targetCategoryId || item.categoryId === targetCategoryId)
  );

  if (activeItems.length === 0) {
    return { source: 'none', updates: [] };
  }

  const catMap = new Map(categories.map((c) => [c.id, c]));
  const completedCountByCat = {};
  items
    .filter((i) => i.status === 'completed')
    .forEach((i) => {
      completedCountByCat[i.categoryId] = (completedCountByCat[i.categoryId] || 0) + 1;
    });

  const payloadItems = activeItems.map((i) => ({
    id: i.id,
    title: i.title,
    categoryId: i.categoryId,
    categoryName: catMap.get(i.categoryId)?.name || 'General',
    categoryPriority: catMap.get(i.categoryId)?.priority || 3,
    personalRating: i.personalRating,
    currentPriority: i.priority,
    priorityLocked: Boolean(i.priorityLocked),
    difficulty: i.difficulty,
    estimatedDuration: i.estimatedDuration,
    targetDate: i.targetDate || null,
    createdAt: i.createdAt,
    tags: i.tags || [],
    status: i.status,
  }));

  const prompt = `Prioritize these bucket list items SEPARATELY within each category (rank 1 = highest priority in that category, then 2, 3, etc.).
Respect "priorityLocked": true — keep its rank equal to "currentPriority" and never override locked priorities.
Consider personalRating, targetDate urgency, difficulty, estimatedDuration, createdAt age (flag neglected/overdue items with isNeglected: true), and category completion momentum (${JSON.stringify(completedCountByCat)}).

Items:
${JSON.stringify(payloadItems, null, 2)}

Return ONLY valid JSON matching this schema:
{
  "recommendations": [
    {
      "itemId": "string",
      "categoryId": "string",
      "rank": 1,
      "reasoning": "concise 1-sentence reason",
      "nextAction": "concrete immediate next step",
      "effort": "short effort summary",
      "isNeglected": false
    }
  ]
}`;

  const result = await callOpenRouter({
    aiConfig,
    messages: [
      { role: 'system', content: aiConfig.systemPrompt || 'You are BucketList AI.' },
      { role: 'user', content: prompt },
    ],
  });

  const recs = result.parsedJson?.recommendations;
  if (!Array.isArray(recs)) {
    throw new Error('AI response did not contain a valid recommendations array.');
  }

  return {
    source: 'openrouter',
    model: result.model,
    updates: recs,
  };
}

export async function runAIAssistant({ aiConfig, userPrompt, items, categories, history = [] }) {
  const catList = categories.map((c) => ({ id: c.id, name: c.name }));
  const itemSummary = items.slice(0, 60).map((i) => ({
    id: i.id,
    title: i.title,
    categoryId: i.categoryId,
    status: i.status,
    priority: i.priority,
    personalRating: i.personalRating,
    difficulty: i.difficulty,
    estimatedDuration: i.estimatedDuration,
    targetDate: i.targetDate,
    priorityLocked: Boolean(i.priorityLocked),
    createdAt: i.createdAt,
  }));

  const systemContent = `${aiConfig.systemPrompt || 'You are BucketList AI.'}
You assist the user with their personal bucket list. You can answer questions, highlight neglected goals, suggest ideas, OR propose concrete changes (adding items or updating priorities).
IMPORTANT: Never assume changes are applied automatically — return proposed actions in JSON so the user can review and confirm them.

Available categories: ${JSON.stringify(catList)}
Current items: ${JSON.stringify(itemSummary)}

Respond in valid JSON with this structure:
{
  "reply": "Helpful markdown/plain text response to the user",
  "proposedActions": [
    {
      "type": "add_item",
      "label": "Add Interstellar to Movies",
      "data": {
        "title": "string",
        "description": "string",
        "categoryId": "matching category id",
        "priority": 1,
        "personalRating": 5,
        "difficulty": "Easy|Moderate|Challenging|Epic",
        "estimatedDuration": "string",
        "tags": ["tag1"]
      }
    },
    {
      "type": "update_priority",
      "label": "Set Priority 1 for ...",
      "itemId": "existing item id",
      "priority": 1,
      "reasoning": "why"
    }
  ]
}
If no modifications are needed (just answering a question or listing items), set "proposedActions": [].`;

  const messages = [
    { role: 'system', content: systemContent },
    ...history.slice(-6).map((m) => ({ role: m.role, content: m.content })),
    { role: 'user', content: userPrompt },
  ];

  const result = await callOpenRouter({ aiConfig, messages });
  if (result.parsedJson && typeof result.parsedJson.reply === 'string') {
    return {
      reply: result.parsedJson.reply,
      proposedActions: Array.isArray(result.parsedJson.proposedActions)
        ? result.parsedJson.proposedActions
        : [],
      model: result.model,
    };
  }
  return {
    reply: result.content,
    proposedActions: [],
    model: result.model,
  };
}

export async function generateInspirationIdeas({ aiConfig, interests, categories }) {
  const catList = categories.map((c) => ({ id: c.id, name: c.name }));
  const prompt = `Generate 5 inspiring, specific, realistic bucket list ideas tailored to these interests: "${interests}".
Match each idea to one of these categories: ${JSON.stringify(catList)}.
Return ONLY valid JSON:
{
  "ideas": [
    {
      "title": "string",
      "description": "1-2 sentences",
      "categoryId": "matching category id",
      "difficulty": "Easy|Moderate|Challenging|Epic",
      "estimatedDuration": "string",
      "personalRating": 4,
      "tags": ["tag1", "tag2"]
    }
  ]
}`;

  const result = await callOpenRouter({
    aiConfig,
    messages: [
      { role: 'system', content: aiConfig.systemPrompt || 'You are BucketList AI.' },
      { role: 'user', content: prompt },
    ],
  });

  if (!Array.isArray(result.parsedJson?.ideas)) {
    throw new Error('Could not parse AI inspiration ideas.');
  }
  return result.parsedJson.ideas;
}
