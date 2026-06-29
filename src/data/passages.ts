export const passages = {
  "Rainbow Passage":
    "When the sunlight strikes raindrops in the air, they act as a prism and form a rainbow. The rainbow is a division of white light into many beautiful colors. These take the shape of a long round arch, with its path high above, and its two ends apparently beyond the horizon.",
  "Sustained /a/":
    "Take a comfortable breath. When ready, sustain /a/ at a comfortable pitch and loudness until the clinician asks you to stop.",
  "Counting 1 to 10":
    "Please count from one to ten at a comfortable loudness. One, two, three, four, five, six, seven, eight, nine, ten.",
  "Other 1": "Custom clinic prompt option 1. This can be replaced later with any clinic-defined speech task.",
  "Other 2": "Custom clinic prompt option 2. This can be replaced later with any clinic-defined speech task."
} as const;

export type PassageName = keyof typeof passages;
export const passageNames = Object.keys(passages) as PassageName[];
