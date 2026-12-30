# SEO das páginas de questões

O gerador usa `build/lib/question-meta.mjs` para títulos e descrições PT/EN.
A prova, o ID e o tema ajudam a identificar a questão na busca e em links
compartilhados. Os termos bilíngues são reconhecidos no enunciado público.
Quando não há correspondência específica, o gerador usa a categoria do
manifesto. O idioma original é indicado na descrição quando difere do idioma
da página.

Alternativas, gabarito, referências e contribuições da comunidade não entram
na seleção do tema. Os metadados não afirmam uma resposta correta. Questões
retiradas permanecem identificadas como retiradas.

## URLs e idiomas

Cada página canônica aponta para sua própria URL com barra final. As versões
PT e EN apontam uma para a outra por `hreflang`, com PT como `x-default`.
Aliases continuam redirecionando para a URL canônica. Os metadados sociais
reutilizam título e descrição da página.

## Verificação

Execute `node --test tests/question-meta.test.mjs` na raiz do Hub.
Os testes conferem os três casos de regressão, a unicidade dos metadados no
manifesto público, os limites de comprimento e as referências nos templates
de idioma. O build completo continua exigindo a dependência Axon já definida
no projeto. A verificação local não comprova indexação ou apresentação no Google.
