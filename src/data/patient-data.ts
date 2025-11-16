import { terminologyData, type Terminology } from '@/lib/terminology-data';

export interface PatientRecord {
  id: string;
  name: string;
  mobile: string;
  disease: string;
  symptoms: string[];
  icd11Code: string;
  namasteCode: string;
  description: string;
  category: string;
  date: string;
}

const generateRandomMobile = () => {
  return `98${Math.floor(10000000 + Math.random() * 90000000)}`;
};

const generateRandomDate = () => {
  const start = new Date(2023, 0, 1);
  const end = new Date();
  const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  return date.toISOString().split('T')[0];
};

const firstNames = ['Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Reyansh', 'Ayaan', 'Krishna', 'Ishaan', 'Saanvi', 'Aanya', 'Aadhya', 'Aaradhya', 'Ananya', 'Pari', 'Diya', 'Myra', 'Anika', 'Avni'];
const lastNames = ['Sharma', 'Verma', 'Gupta', 'Singh', 'Kumar', 'Patel', 'Shah', 'Mehta', 'Joshi', 'Gandhi'];

const generateRandomName = () => {
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  return `${firstName} ${lastName}`;
}

const getRandomTerminology = (): Terminology => {
  return terminologyData[Math.floor(Math.random() * terminologyData.length)];
};

export const samplePatientData: PatientRecord[] = Array.from({ length: 20 }, (_, i) => {
  const term = getRandomTerminology();
  return {
    id: `PAT-${1001 + i}`,
    name: generateRandomName(),
    mobile: generateRandomMobile(),
    disease: term.namasteTerm,
    symptoms: term.symptoms || ['Not specified'],
    icd11Code: term.icd11TmCode,
    namasteCode: term.namasteCode,
    description: term.description,
    category: term.category || 'General',
    date: generateRandomDate(),
  };
});
