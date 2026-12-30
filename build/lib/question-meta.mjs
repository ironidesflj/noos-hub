// Termos editoriais bilíngues. A ordem não determina a resposta da questão.
const exams = {
  CTFL: ['ISTQB CTFL','ISTQB CTFL'],
  CTALTA: ['ISTQB CTAL-TA','ISTQB CTAL-TA'],
  CTALTM: ['ISTQB CTAL-TM','ISTQB CTAL-TM'],
  CTALAT: ['ISTQB CTAL-AT','ISTQB CTAL-AT'],
  CTAI: ['ISTQB CT-AI','ISTQB CT-AI'],
  AZ900: ['Azure AZ-900','Azure AZ-900'],
  DBDEA: ['Databricks Data Engineer Associate','Databricks Data Engineer Associate'],
}

const categories = {
  platform:['Plataforma de dados','Data platform'],
  ingestion:['Ingestão de dados','Data ingestion'],
  transformation:['Transformação de dados','Data transformation'],
  jobs:['Orquestração de pipelines','Pipeline orchestration'],
  cicd:['CI/CD','CI/CD'], troubleshooting:['Diagnóstico de pipelines','Pipeline troubleshooting'],
  governance:['Governança de dados','Data governance'],
  'cloud-concepts':['Conceitos de nuvem','Cloud concepts'],
  architecture:['Arquitetura Azure','Azure architecture'],
  management:['Gestão e governança Azure','Azure management and governance'],
  fund:['Fundamentos de teste','Testing fundamentals'],
  proc:['Ciclo de vida de testes','Testing lifecycle'],
  est:['Teste estático','Static testing'],
  tec:['Técnicas de teste','Test techniques'],
  mgmt:['Gestão de testes','Test management'],
  fer:['Ferramentas de teste','Test tools'],
  analyst:['Análise de testes','Test analysis'],
  manager:['Gestão de testes','Test management'],
  ai:['Teste de IA','AI testing'],
  agile:['Teste ágil','Agile testing'],
}

// Cada linha contém o rótulo PT, o rótulo EN e expressões literais reconhecidas.
// Só o enunciado público é consultado. Alternativas e gabarito não participam.
const terms = [
  ['tissue testers','tissue testers','tissue testers'],
  ['execução de sessão exploratória','exploratory session execution','fase de execucao da sessao exploratoria|exploratory session execution'],
  ['sessão de teste exploratório','exploratory testing session','sessao exploratoria|sessao de teste exploratorio|exploratory testing session'],
  ['charter de teste exploratório','exploratory test charter','charter exploratorio|exploratory test charter'],
  ['testes de caixa branca','white-box testing','caixa branca|white-box testing'],
  ['testes de caixa preta','black-box testing','caixa preta|black-box testing'],
  ['análise de causa raiz','root cause analysis','analise de causa raiz|root cause analysis'],
  ['relatório de defeito','defect report','relatorio de defeito|defect report'],
  ['gerenciamento de configuração','configuration management','gerenciamento de configuracao|configuration management'],
  ['riscos de projeto','project risks','riscos de projeto|risco de projeto|project risks'],
  ['planejamento de testes','test planning','planejamento de testes|planejamento do teste|test planning'],
  ['conclusão de testes','test completion','conclusao de testes|test completion'],
  ['implementação de testes','test implementation','implementacao de testes|test implementation'],
  ['execução de testes','test execution','execucao de testes|test execution'],
  ['melhoria do processo de teste','test process improvement','melhoria do processo de teste|test process improvement'],
  ['riscos de qualidade','quality risks','riscos de qualidade|quality risks'],
  ['suíte de regressão','regression suite','suite de regressao|regression suite'],
  ['qualidade de dados','data quality','qualidade de dados|data quality'],
  ['rede neural','neural networks','rede neural|neural network'],
  ['aprendizado por reforço','reinforcement learning','aprendizado por reforco|reinforcement learning'],
  ['validação cruzada','cross-validation','validacao cruzada|cross-validation'],
  ['classificação de imagens','image classification','classificador de imagens|image classification'],
  ['reconhecimento facial','facial recognition','reconhecimento facial|facial recognition'],
  ['critérios de aceite','acceptance criteria','criterios de aceite'],
  ['educação a distância','distance education','educacao a distancia|distance education'],
  ['sensores IIoT','IIoT sensors','sensores iiot|iiot sensors'],
  ['diagnóstico de consultas SQL','SQL query diagnostics','query performance insights|sql query performance'],
  ['erro, defeito e falha','error, defect and failure','erro, defeito e falha|error, defect and failure|errors, defects and failures'],
  ['critérios de saída','exit criteria','criterios de saida|exit criteria'],
  ['critérios de entrada','entry criteria','criterios de entrada|entry criteria'],
  ['análise de valor limite','boundary value analysis','analise de valor limite|boundary value analysis'],
  ['particionamento de equivalência','equivalence partitioning','particionamento de equivalencia|equivalence partitioning'],
  ['tabela de decisão','decision table','tabela de decisao|decision table'],
  ['transição de estados','state transition','transicao de estados|state transition'],
  ['cobertura de instruções','statement coverage','cobertura de instrucoes|statement coverage'],
  ['cobertura de ramos','branch coverage','cobertura de ramos|branch coverage'],
  ['cobertura de condições','condition coverage','cobertura de condicoes|condition coverage'],
  ['testes exploratórios','exploratory testing','testes exploratorios|teste exploratorio|exploratory testing'],
  ['testes de usabilidade','usability testing','testes de usabilidade|teste de usabilidade|usability testing'],
  ['testes de regressão','regression testing','testes de regressao|teste de regressao|regression testing'],
  ['testes de desempenho','performance testing','testes de desempenho|teste de desempenho|performance testing'],
  ['testes de segurança','security testing','testes de seguranca|teste de seguranca|security testing'],
  ['testes de integração','integration testing','testes de integracao|teste de integracao|integration testing'],
  ['testes de aceitação','acceptance testing','testes de aceitacao|teste de aceitacao|acceptance testing'],
  ['testes de sistema','system testing','testes de sistema|teste de sistema|system testing'],
  ['testes de componente','component testing','testes de componente|teste de componente|component testing|unit testing'],
  ['análise de risco de produto','product risk analysis','analise de risco de produto|product risk analysis|risco principal de produto'],
  ['testes baseados em risco','risk-based testing','baseados em risco|risk-based testing'],
  ['revisão de código','code review','revisao de codigo|code review'],
  ['revisão de testes','test reviews','revisao de testes|test reviews'],
  ['rastreabilidade de testes','test traceability','rastreabilidade|traceability'],
  ['gestão de defeitos','defect management','gestao de defeitos|defect management'],
  ['métricas de teste','test metrics','metricas de teste|test metrics'],
  ['relatórios de teste','test reporting','relatorio de teste|relatorios de teste|test reporting'],
  ['estimativa de testes','test estimation','estimativa de testes|test estimation'],
  ['automação de testes','test automation','automacao de testes|test automation'],
  ['framework de automação','automation framework','framework de automacao|automation framework'],
  ['teste orientado a palavras-chave','keyword-driven testing','palavras-chave|keyword-driven testing'],
  ['teste orientado a dados','data-driven testing','orientado a dados|data-driven testing'],
  ['histórias de usuário','user stories','historias de usuario|user stories|user story'],
  ['critérios de aceitação','acceptance criteria','criterios de aceitacao|acceptance criteria'],
  ['jornada do usuário','user journey','jornada do usuario|user journey'],
  ['integração contínua','continuous integration','integracao continua|continuous integration'],
  ['entrega contínua','continuous delivery','entrega continua|continuous delivery'],
  ['aprendizado de máquina','machine learning','aprendizado de maquina|machine learning'],
  ['modelos de linguagem','large language models','modelos de linguagem|modelo de linguagem|large language model|llm'],
  ['janela de contexto','context window','janela de contexto|context window'],
  ['alucinações de IA','AI hallucinations','alucinacoes|hallucinations'],
  ['dados de treinamento','training data','dados de treinamento|training data'],
  ['viés em modelos de IA','AI model bias','vies|bias'],
  ['testes de IA generativa','generative AI testing','ia generativa|generative ai'],
  ['aprendizado supervisionado','supervised learning','aprendizado supervisionado|supervised learning'],
  ['cobertura de testes','test coverage','cobertura de testes|cobertura de teste|test coverage'],
  ['níveis de teste','test levels','niveis de teste|test levels'],
  ['princípios de teste','testing principles','principios de teste|testing principles'],
  ['custos no Azure','Azure costs','azure cost management|cost management|custos no azure|custo do azure'],
  ['Azure Policy','Azure Policy','azure policy'],
  ['grupos de recursos','resource groups','grupos de recursos|grupo de recursos|resource groups|resource group'],
  ['Azure Resource Manager','Azure Resource Manager','azure resource manager|arm templates'],
  ['Azure Portal','Azure portal','azure portal'],
  ['máquinas virtuais Azure','Azure virtual machines','azure virtual machines|azure virtual machine|maquinas virtuais'],
  ['armazenamento de blobs','blob storage','blob storage|armazenamento de blobs'],
  ['armazenamento de arquivos','file storage','azure files|file storage|armazenamento de arquivos'],
  ['Azure Functions','Azure Functions','azure functions|azure function'],
  ['Azure App Service','Azure App Service','azure app service'],
  ['Microsoft Entra ID','Microsoft Entra ID','microsoft entra id|azure active directory|entra id'],
  ['controle de acesso baseado em função','role-based access control','controle de acesso baseado em funcao|role-based access control|azure rbac'],
  ['grupos de segurança de rede','network security groups','grupos de seguranca de rede|network security groups'],
  ['zonas de disponibilidade','availability zones','zonas de disponibilidade|availability zones'],
  ['regiões Azure','Azure regions','regioes do azure|azure regions'],
  ['responsabilidade compartilhada','shared responsibility','responsabilidade compartilhada|shared responsibility'],
  ['modelos de nuvem','cloud models','modelos de nuvem|cloud models|public cloud|nuvem publica'],
  ['elasticidade na nuvem','cloud elasticity','elasticidade|elasticity'],
  ['alta disponibilidade','high availability','alta disponibilidade|high availability'],
  ['serviços IaaS','IaaS','iaas'],['serviços PaaS','PaaS','paas'],['serviços SaaS','SaaS','saas'],
  ['Delta Lake','Delta Lake','delta lake'],
  ['tabelas Delta','Delta tables','delta tables|delta table|tabelas delta|tabela delta'],
  ['Structured Streaming','Structured Streaming','structured streaming'],
  ['Auto Loader','Auto Loader','auto loader'],
  ['Change Data Feed','Change Data Feed','change data feed'],
  ['evolução de esquema','schema evolution','schema evolution|evolucao de esquema'],
  ['Unity Catalog','Unity Catalog','unity catalog'],
  ['Lakeflow Jobs','Lakeflow Jobs','lakeflow jobs|lakeflow job'],
  ['Lakeflow Declarative Pipelines','Lakeflow Declarative Pipelines','lakeflow declarative pipelines'],
  ['checkpoint de streaming','streaming checkpoints','streaming checkpoint|checkpoint location|checkpointing'],
  ['Kafka e ingestão','Kafka ingestion','confluent kafka|kafka topic'],
  ['otimização de consultas','query optimization','query optimization|otimizacao de consultas'],
  ['Adaptive Query Execution','Adaptive Query Execution','adaptive query execution'],
  ['BroadcastHashJoin','BroadcastHashJoin','broadcasthashjoin'],
  ['PySpark','PySpark','pyspark'],
  ['Delta MERGE','Delta MERGE','merge into|delta merge'],
  ['compactação de arquivos','file compaction','auto compaction'],
  ['comando OPTIMIZE','OPTIMIZE command','optimize command'],
  ['arquivos pequenos','small files','small files|arquivos pequenos'],
  ['liquid clustering','liquid clustering','liquid clustering'],
  ['SQL warehouses','SQL warehouses','sql warehouse'],
  ['Databricks Repos','Databricks Repos','databricks repos|git folders'],
  ['Databricks Asset Bundles','Databricks Asset Bundles','asset bundles|asset bundle'],
  ['secret scopes','secret scopes','secret scopes|secret scope'],
  ['ferramentas de governança','governance tools','data lineage|linhagem de dados'],
]

const normalize = s => String(s ?? '').normalize('NFD').replace(/\p{M}/gu,'')
  .toLowerCase().replace(/\s+/gu,' ').trim()
const escapePattern = s => s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
const indexed = terms.map(([pt,en,aliases])=>({labels:[pt,en],
  patterns:aliases.split('|').map(alias=>({
    length:normalize(alias).length,
    re:new RegExp('(?:^|[^a-z0-9])'+escapePattern(normalize(alias))+'(?=$|[^a-z0-9])','u'),
  }))}))

function subject(record,index){
  const statement=normalize(record?.snapshot?.statement)
  // O problema descrito é diagnóstico de consultas. Arquivos pequenos são
  // apenas um dos sintomas e não identificam, por si, o comando a aplicar.
  if(record?.exam==='DBDEA'&&/\bsql\b/u.test(statement)&&
    /\b(?:queries|query|consultas|consulta)\b/u.test(statement)&&
    /\b(?:performance problems|performance issues|desempenho)\b/u.test(statement))
    return index===0?'diagnóstico de consultas SQL':'SQL query diagnostics'
  let best=null
  for(const item of indexed) for(const p of item.patterns){
    const match=p.re.exec(statement)
    if(match&&(!best||p.length>best.length||p.length===best.length&&match.index<best.position))
      best={length:p.length,position:match.index,label:item.labels[index]}
  }
  if(best)return best.label
  for(const key of Array.isArray(record?.topics)?record.topics:[]){
    if(Object.hasOwn(categories,key))return categories[key][index]
  }
  return index===0?'o tema da certificação':'the certification topic'
}

function shorten(text,max){
  const chars=Array.from(text)
  if(chars.length<=max)return text
  const head=chars.slice(0,max-1).join('')
  return (head.replace(/\s+\S*$/u,'')||head)+'…'
}

export function metadata(record,lang){
  const index=lang==='pt'?0:1
  const exam=Object.hasOwn(exams,record?.exam)?exams[record.exam][index]:
    (index===0?'Certificação':'Certification')
  // O ID completo permanece na descrição e a parte numérica distingue títulos.
  const id=typeof record?.id==='string'&&/^[A-Z0-9]+(?:-[A-Z0-9]+)+$/.test(record.id)
    ?record.id:(index===0?'Questão':'Question')
  const number=/\d{5}$/.test(id)?id.slice(-5):id
  const topic=subject(record,index)
  const retired=record?.retired===true
  const label=retired?(index===0?'Questão retirada':'Retired question'):(index===0?'Questão':'Question')
  const titleExam=record?.exam==='DBDEA'?'Databricks DBDEA':exam
  const prefix=titleExam+': '
  const suffix=' · '+number+' | Noos'
  const title=prefix+shorten((retired?(index===0?'retirada · ':'retired · '):'')+topic,
    Math.max(12,65-Array.from(prefix+suffix).length))+suffix
  const original=normalize(record?.lang)
  const languageNote=index===0
    ?(/^en\b/u.test(original)?' Enunciado em inglês.':'')
    :(/^pt\b/u.test(original)?' Stem in Portuguese.':'')
  const description=retired
    ?(index===0
      ?label+' '+id+' sobre '+topic+'. Página mantida para consulta e citação de versões anteriores.'
      :label+' '+id+' on '+topic+'. This page remains available for reference and citation.')
    :(index===0
      ?'Questão '+id+' de '+exam+' sobre '+topic+'.'+languageNote+' Consulte as alternativas e a referência no Noos.'
      :'Question '+id+' for '+exam+' on '+topic+'.'+languageNote+' Explore the options and reference on Noos.')
  return {title,description:shorten(description,165)}
}
