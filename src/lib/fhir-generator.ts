import { type Terminology } from './terminology-data';

export function generateProblemList(term: Terminology): string {
  const now = new Date().toISOString();

  const conditionResource = {
    resourceType: 'Condition',
    id: `condition-${term.id}`,
    meta: {
      profile: [
        'http://nrces.in/ndhb/fhir/r4/StructureDefinition/Condition',
      ],
    },
    clinicalStatus: {
      coding: [
        {
          system: 'http://terminology.hl7.org/CodeSystem/condition-clinical',
          code: 'active',
          display: 'Active'
        },
      ],
    },
    verificationStatus: {
      coding: [
        {
          system:
            'http://terminology.hl7.org/CodeSystem/condition-ver-status',
          code: 'confirmed',
          display: 'Confirmed'
        },
      ],
    },
    category: [
      {
        coding: [
          {
            system: 'http://terminology.hl7.org/CodeSystem/condition-category',
            code: 'problem-list-item',
            display: 'Problem List Item',
          },
        ],
      },
    ],
    code: {
      text: `${term.namasteTerm} / ${term.icd11TmTerm}`,
      coding: [
        {
          system: 'http://ayush.gov.in/namaste',
          code: term.namasteCode,
          display: term.namasteTerm,
        },
        ...(term.icd11TmCode && term.icd11TmCode !== 'N/A' ? [{
          system: 'https://id.who.int/icd/release/11/mms',
          code: term.icd11TmCode,
          display: term.icd11TmTerm,
        }] : []),
        ...(term.icd11BiomedicineCode && term.icd11BiomedicineCode !== 'N/A'
          ? [
              {
                system: 'https://id.who.int/icd/release/11/mms',
                code: term.icd11BiomedicineCode,
                display: term.icd11BiomedicineTerm,
              },
            ]
          : []),
      ],
    },
    subject: {
      reference: 'Patient/1',
      display: 'ABHA-XXXXXXXXXXXXXX',
    },
    recordedDate: now,
  };

  const fhirResource = {
    resourceType: 'List',
    id: `problemlist-${term.id}`,
    meta: {
      profile: [
        'http://nrces.in/ndhb/fhir/r4/StructureDefinition/ProblemList',
      ],
    },
    status: 'current',
    mode: 'snapshot',
    title: `Problem List for Patient`,
    code: {
      coding: [
        {
          system: 'http://snomed.info/sct',
          code: '118235002',
          display: 'Problem list',
        },
      ],
    },
    subject: {
      reference: 'Patient/1',
      display: 'ABHA-XXXXXXXXXXXXXX',
    },
    date: now,
    entry: [
      {
        item: {
          reference: `urn:uuid:${conditionResource.id}`,
          display: term.namasteTerm,
        },
      },
    ],
  };

  const bundle = {
    resourceType: "Bundle",
    id: `bundle-problemlist-${term.id}`,
    type: "collection",
    entry: [
        {
            fullUrl: `urn:uuid:${fhirResource.id}`,
            resource: fhirResource,
        },
        {
            fullUrl: `urn:uuid:${conditionResource.id}`,
            resource: conditionResource,
        }
    ]
  }

  return JSON.stringify(bundle, null, 2);
}
