
export const PROFILES = [
  { id: "1", label: "Studente universitario" },
  { id: "2", label: "Notaio o praticante notaio" },
  { id: "3", label: "Avvocato o praticante avvocato" },
  { id: "4", label: "Candidato alla magistratura" },
] as const;

export type ProfileId = typeof PROFILES[number]['id'];

export const STYLE_RULES = `Parola precisa; verbi attivi; evita passivi/nominalizzazioni; evita avverbi vacui; simmetria formale.`;
