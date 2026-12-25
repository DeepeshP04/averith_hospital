export function aiProviderConfigured() {
  return Boolean(process.env.AI_API_KEY);
}

export async function generateAgentTurn({ message, state, context, history, tools, executeTool }) {
  if (!aiProviderConfigured()) return null;
  const baseUrl = (process.env.AI_API_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
  const model = process.env.AI_MODEL || 'gpt-4o-mini';
  const prompt = [
    'You are a secure hospital appointment assistant.',
    'Help with hospital information, FAQs, facilities, reviews, doctor discovery, appointment lookup, booking, and cancellation.',
    'Use tools for every database-backed fact and every real-world action.',
    'Use the get_hospital_information tool for facility, visiting, insurance, emergency, contact, review, and FAQ questions.',
    'Tell users that published testimonials are illustrative unless they are confirmed as real by the hospital.',
    'Never invent doctors, departments, dates, fees, patients, availability, or appointment status.',
    'Never provide diagnoses or medical advice. Encourage emergency users to contact emergency services.',
    'Only cancel or create an appointment after required confirmation.',
    'Before creating a booking, use prepare_booking_confirmation and ask the user to choose Confirm booking.',
    `Current workflow state: ${state}`,
    `Verified booking context: ${JSON.stringify({
      doctor: context.selectedDoctor || null,
      date: context.date || null,
      time: context.time || null,
      name: context.name || null,
      email: context.email || null,
      phone: context.phone || null,
      reason: context.reason || null,
      availableSlots: context.availableSlots || []
    })}`
  ].join('\n');

  const messages = [
    { role: 'system', content: prompt },
    ...(history || []).slice(-16),
    { role: 'user', content: message }
  ];

  try {
    for (let round = 0; round < 3; round += 1) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      let response;
      try {
        response = await fetch(`${baseUrl}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.AI_API_KEY}`
          },
          body: JSON.stringify({
            model,
            temperature: 0.2,
            parallel_tool_calls: false,
            tool_choice: 'auto',
            messages,
            tools
          }),
          signal: controller.signal
        });
      } finally {
        clearTimeout(timeout);
      }

      if (!response.ok) return null;
      const body = await response.json();
      const choice = body.choices?.[0];
      const assistantMessage = choice?.message;
      if (!assistantMessage) return null;

      if (assistantMessage.tool_calls?.length) {
        messages.push(assistantMessage);
        for (const toolCall of assistantMessage.tool_calls) {
          let args = {};
          try {
            args = JSON.parse(toolCall.function?.arguments || '{}');
          } catch {
            args = {};
          }
          let result;
          try {
            result = await executeTool(toolCall.function?.name, args);
          } catch (error) {
            result = { success: false, message: error.message || 'The requested action failed.' };
          }
          messages.push({
            role: 'tool',
            tool_call_id: toolCall.id,
            content: JSON.stringify(result)
          });
        }
        continue;
      }

      return {
        reply: assistantMessage.content?.trim() || null,
        toolUsed: false
      };
    }
  } catch {
    return null;
  }
  return null;
}
