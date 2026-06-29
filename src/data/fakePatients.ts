export type FakePatient = {
  firstName: string;
  lastName: string;
  mrn: string;
  dob: string;
  lastVisitDate: string;
  visitNumber: number;
  sex: string;
  gender: string;
};

export const fakePatients: FakePatient[] = [
  {
    firstName: "Maya",
    lastName: "Patel",
    mrn: "XYZ-1234",
    dob: "1971-08-14",
    lastVisitDate: "2026-04-18",
    visitNumber: 3,
    sex: "Female",
    gender: "Woman"
  },
  {
    firstName: "Jon",
    lastName: "Doe",
    mrn: "000123456789012",
    dob: "1984-03-09",
    lastVisitDate: "2026-01-27",
    visitNumber: 2,
    sex: "Male",
    gender: "Man"
  },
  {
    firstName: "Avery",
    lastName: "Morgan",
    mrn: "SV-778812345",
    dob: "1992-11-22",
    lastVisitDate: "2026-03-12",
    visitNumber: 4,
    sex: "Other / Not specified",
    gender: "Non-binary"
  },
  {
    firstName: "Elena",
    lastName: "Rivera",
    mrn: "MRN-440019283746",
    dob: "1966-06-05",
    lastVisitDate: "2025-12-03",
    visitNumber: 5,
    sex: "Female",
    gender: "Woman"
  }
];
