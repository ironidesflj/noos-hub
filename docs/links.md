# F21.1 · Central de links Noos

O endereço permanente da bio é `https://noos.study/links`. A página estática fica em `links/index.html`. A configuração existente `trailingSlash: true` normaliza para `/links/`. A entrada na Central não atribui campanha. O HTML contém os dois apps, os dois guias e a página institucional mesmo sem JavaScript. O idioma vem da escolha PT/EN na URL, da preferência do Hub ou do navegador. A versão sem JavaScript usa português.

## Destaque

O navegador consulta `GET https://cortex.noos.study/links/featured` sem credenciais, referência ou cache. Só aceita HTTP 200, JSON com um único campo `id` e um dos dois valores conhecidos. O piloto inicial é configurado no Cortex como `synapse`. A Central nunca escolhe um piloto por omissão.

| Seletor | Questão | Identificador público do conteúdo |
| --- | --- | --- |
| synapse | SYN-CTFL-00001 | v2_carrossel_desafio_ctfl_00001 |
| ranvier | RAN-AZ900-00087 | v2_carrossel_desafio_00087 |

As URLs são literais locais em `links/links.js` e devem coincidir com `instagramTracking(id).url` do Cortex. Não incorporar uma URL fornecida pelo serviço. Os links de destaque mantêm o destino PT do contrato em ambos os idiomas. A resposta `{"id":null}`, um contrato inválido, redirecionamento, falha de rede ou espera superior a 3,5 segundos mantêm os cinco destinos sem UTM. Na volta pelo cache de navegação, a página descarta o destaque antes de consultar novamente.

## Consentimento

O rodapé permite aderir ou revogar pelo controle do Hub. Cada clique consulta o consentimento de `noos.metrics.v1`. Na ausência de consentimento válido ou com exclusão pendente, a navegação continua sem contagem. A Central não registra aberturas em `/events`. A exclusão explícita dos registros vinculados ao navegador usa o mecanismo existente do Hub, separado dos contadores agregados.

O POST para `https://cortex.noos.study/links/click` contém somente `{"key":"ctfl"}`, por exemplo. São cinco chaves permanentes (`synapse`, `ranvier`, `ctfl`, `az900`, `home`) e uma ativa entre `featured-synapse` e `featured-ranvier`. O envio usa keepalive sem cookies, identificadores ou referência. O Cortex deve aceitar apenas a origem `https://noos.study`, incluindo o preflight JSON. Falhas de contagem não bloqueiam o link. Cliques agregados não medem usuários únicos nem comprovam conversão.

## Verificação e reversão

- Execute `npm ci`, `npm run build`, `npm run qa`, `node --test tests/*.test.mjs` e `python3 -B scripts/links-static.py`. O último teste usa apenas a interface local e confere o HTML servido após a normalização da barra.
- Com Chrome e Playwright Core disponíveis, rode `PLAYWRIGHT_CORE=/caminho/playwright-core/index.mjs QA_OUT=.qa-dist node scripts/links-qa.mjs`. O teste usa arquivos locais e respostas simuladas, sem registrar eventos reais. Cobre 320, 390, 768 e 1280 px, PT/EN, consentimento, pausa, indisponibilidade e navegação sem JavaScript.
- Após implantação, conferir o redirecionamento real da Vercel, o GET com CORS, os destinos e o consentimento no navegador. Uma prévia em outro domínio não tem a origem de produção.
- Para pausar o destaque, usar o seletor nulo no Cortex. Em caso de regressão, restaurar a versão anterior do Hub e verificar a URL da bio antes de divulgar a Central. A implantação não autoriza postagem nem edição de perfil.
