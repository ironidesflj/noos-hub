const exams = {
  CTFL: "ISTQB CTFL", CTALTA: "ISTQB CTAL-TA", CTALTM: "ISTQB CTAL-TM",
  CTALAT: "ISTQB CTAL-AT", CTAI: "ISTQB CT-AI", AZ900: "Azure AZ-900",
  DBDEA: "Databricks Data Engineer Associate",
};

function excerpt(value, max) {
  const text = Array.from(value.replace(/\s+/gu, " ").trim());
  if (text.length <= max) return text.join("");
  const start = text.slice(0, max - 1).join("");
  const whole = start.replace(/\s+\S*$/u, "");
  return (whole || start) + "…";
}

export function metadata(record, lang) {
  const exam = exams[record.exam] ?? record.exam;
  const text = record.snapshot.statement;
  const label = record.retired
    ? (lang === "pt" ? "Questão retirada" : "Retired question")
    : (lang === "pt" ? "Questão" : "Question");
  const number = record.id.split("-").at(-1);
  const subjects = {
    platform:['Plataforma','Platform'], ingestion:['Ingestão de dados','Data ingestion'],
    transformation:['Transformação de dados','Data transformation'], jobs:['Orquestração','Orchestration'],
    cicd:['CI/CD','CI/CD'],troubleshooting:['Diagnóstico','Troubleshooting'],governance:['Governança','Governance'],
    'cloud-concepts':['Conceitos de nuvem','Cloud concepts'],architecture:['Arquitetura','Architecture'],
    management:['Gestão e governança','Management and governance'],
    fund:['Fundamentos de teste','Testing fundamentals'],proc:['Ciclo de vida','Software lifecycle'],
    est:['Teste estático','Static testing'],tec:['Técnicas de teste','Test techniques'],
    mgmt:['Gestão de testes','Test management'],fer:['Ferramentas','Test tools'],
    analyst:['Análise de testes','Test analysis'],manager:['Gestão de testes','Test management'],
    ai:['Teste de IA','AI testing'],agile:['Teste ágil','Agile testing']
  };
  const topic = subjects[record.topics?.[0]]?.[lang === 'pt' ? 0 : 1] || excerpt(text, 45);
  const title = exam + " · " + topic + " | " + label + " " + number + " · Noos";
  const description = excerpt(label + " " + record.id + " · " + text, 165);
  return { title, description };
}
