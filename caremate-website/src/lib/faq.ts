/**
 * Homepage questions. The same text is rendered on the page, emitted as FAQPage
 * JSON-LD, written to the static HTML for crawlers, and included in llms.txt.
 * Keep every answer consistent with the status labels in platform.ts.
 */
export type FaqItem = { question: string; answer: string };

export const HOME_FAQ: FaqItem[] = [
  {
    question: 'What is CareMate?',
    answer:
      'CareMate is a Personal Health Intelligence Network (PHIN) that connects people, healthcare organisations and digital health services through three layers: Integration, Interoperability and Intelligence.',
  },
  {
    question: 'What is a Personal Health Intelligence Network?',
    answer:
      'A Personal Health Intelligence Network connects a person’s health information, the organisations that care for them and the services built on top of that information, with patient consent and open standards deciding what moves. CareMate’s patient app, Care Portal, messaging, EHR and laboratory information system are live. The intelligence layer is planned.',
  },
  {
    question: 'Does CareMate support FHIR and SMART on FHIR?',
    answer:
      'CareMate uses FHIR R4 and SMART on FHIR for standards-based exchange. The patient-authorised SMART on FHIR flow has been tested with a compatible application and sandbox. Access depends on patient consent and verified organisations.',
  },
  {
    question: 'Is CareMate an electronic health record (EHR)?',
    answer:
      'CareMate offers a CareMate EHR for digital clinical information workflows and a CareMate laboratory information system (LIS) for laboratory workflows. Care Portal is separate: it connects verified organisations with CareMate patients and is not an EHR.',
  },
  {
    question: 'Who can use CareMate?',
    answer:
      'Patients and families use the CareMate app on iOS and Android, which has a free plan. Healthcare providers, payers, startups and other third-party organisations use Care Portal to connect with patients or to integrate and build on CareMate. Providers and laboratories also use the EHR and laboratory information system. Developer API access is in beta for verified organisations. Institutions can explore partnerships.',
  },
  {
    question: 'Which CareMate products are live, in beta or planned?',
    answer:
      'Live: patient app, Care Portal, messaging, EHR and laboratory information system. Beta: Developer API. Tested: interoperability gateway and FHIR with SMART on FHIR. Planned: the Intelligence layer, including health insights, population and care analytics, and developer intelligence.',
  },
  {
    question: 'Does CareMate sell patient data?',
    answer:
      'No. CareMate does not sell identifiable patient data. Patient identity, consent and permission decide what moves, and registered organisations receive controlled access.',
  },
];
