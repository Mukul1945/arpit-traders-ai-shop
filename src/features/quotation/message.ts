export function makeQuotationMessage(input: {
  items: { title: string; requirement: string }[];
  name: string;
  phone: string;
  location: string;
  fulfilment: string;
  notes: string;
}) {
  return [
    "Hi Arpit Traders, I would like a quotation.",
    ...(input.items.length
      ? [
          "",
          "Materials:",
          ...input.items.map(
            (item, i) =>
              `${i + 1}. ${item.title}${item.requirement.trim() ? ` — ${item.requirement.trim()}` : " — please confirm options"}`,
          ),
        ]
      : []),
    "",
    `Name: ${input.name.trim()}`,
    ...(input.phone.trim() ? [`Phone: ${input.phone.trim()}`] : []),
    `Preference: ${input.fulfilment}`,
    ...(input.location.trim() ? [`Area: ${input.location.trim()}`] : []),
    ...(input.notes.trim() ? [`Additional requirements: ${input.notes.trim()}`] : []),
    "",
    "Please confirm current rates, availability and delivery charges if applicable.",
  ].join("\n");
}
