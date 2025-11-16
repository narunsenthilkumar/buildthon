import diseaseMappings from '@/data/disease-mappings.json';

export interface Terminology {
  id: string;
  namasteCode: string;
  namasteTerm: string;
  system: 'Ayurveda' | 'Siddha' | 'Unani' | 'Yoga' | 'Homoeopathy' | 'ICD-11' | 'NAMASTE';
  whoAyurvedaTerm: string; // This will be mapped from 'disease'
  icd11TmCode: string;
  icd11TmTerm: string;
  icd11BiomedicineCode?: string;
  icd11BiomedicineTerm?: string;
  description: string;
  symptoms?: string[];
  category?: string;
}

const parseMappings = (data: any): Terminology[] => {
  if (!data.disease_mappings) return [];

  return data.disease_mappings.map((item: any, index: number) => {
    // Ensure system is one of the allowed literal types, with a fallback.
    const systemMap = {
      'Ayurveda': 'Ayurveda',
      'Siddha': 'Siddha',
      'Yoga': 'Yoga',
      'Homoeopathy': 'Homoeopathy'
    } as const;
    
    const system = item.system in systemMap ? systemMap[item.system as keyof typeof systemMap] : 'NAMASTE';

    return {
      id: `${item.namaste_code}-${index}`,
      namasteCode: item.namaste_code,
      namasteTerm: item.disease,
      system: system,
      whoAyurvedaTerm: item.disease, // Mapping disease to whoAyurvedaTerm
      icd11TmCode: item.icd11_code,
      icd11TmTerm: item.disease, // Mapping disease to icd11TmTerm
      description: item.description,
      symptoms: item.symptoms || [],
      category: item.category,
    };
  }).filter((item: any): item is Terminology => item !== null);
};

const allTerms = parseMappings(diseaseMappings);

// Remove duplicates based on a composite key of namasteCode and icd11_code
const uniqueTerms = Array.from(new Map(allTerms.map(item => [`${item.namasteCode}-${item.icd11TmCode}`, item])).values());

export const terminologyData: Terminology[] = uniqueTerms;

    