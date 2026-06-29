export type NormativeProfile = {
  f0: number;
  loudness: number;
  airflow: number;
  pressure: number;
  cpp: number;
};

export const normativeProfiles: Record<string, NormativeProfile> = {
  Female: { f0: 210, loudness: 72, airflow: 130, pressure: 7.0, cpp: 13.0 },
  Male: { f0: 125, loudness: 72, airflow: 120, pressure: 7.0, cpp: 13.0 },
  "Other / Not specified": { f0: 165, loudness: 72, airflow: 125, pressure: 7.0, cpp: 13.0 }
};

export const getNormativeProfile = (sex: string) => normativeProfiles[sex] ?? normativeProfiles["Other / Not specified"];
