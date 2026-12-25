export function aiProviderConfigured() {
  return Boolean(process.env.AI_API_KEY);
}

export async function generateAgentReply({ message, state, context, fallbackMessage }) {
  if (!aiProviderConfigured()) {
    return fallbackMessage;
  }

  const baseUrl = (process.env.AI_API_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
  const model = process.env.AI_MODEL || 'gpt-4o-mini';

  const prompt = [
    'You are a hospital appointment assistant.',
    'Use the provided workflow state and data. Never invent doctors, dates, or available times.',
    `Current workflow state: ${state}`,
    `Selected context: ${JSON.stringify({
      doctor: context.selectedDoctor || null,
      date: context.date || null,
      availableSlots: context.availableSlots || []
    })}`,
    `The deterministic backend result to present to the user is: ${fallbackMessage}`,
    'Rewrite the backend result naturally and briefly. Do not add information that is not in it.'
  ].join('\n');

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.AI_API_KEY}`
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        messages: [
          { role: 'system', content: prompt },
          { role: 'user', content: message }
        ]
      })
    });

    if (!response.ok) {
      return fallbackMessage;
    }
    const body = await response.json();
    return body.choices?.[0]?.message?.content?.trim() || fallbackMessage;
  } catch (error) {
    return fallbackMessage;
  }
}
