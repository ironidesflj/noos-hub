# F23 · Link da campanha de vídeo CTFL

`https://noos.study/ctfl-video` normaliza para `/ctfl-video/` e serve uma página estática de redirecionamento imediato para a questão `SYN-CTFL-00001` no Hub. O destino corresponde à URL calculada por `routes({channel:'youtube',format:'video',topic:'ctfl_00001',variant:'explicacao'})` no Cortex. O destino leva ao Synapse; os UTMs são `youtube`, `video`, `ctfl_fundamentos` e `v2_video_explicacao_ctfl_00001`.

A atribuição no Hub segue o consentimento independente `noos.metrics.v1`. Sem consentimento válido não há evento; a navegação e o encaminhamento para o app continuam. O link curto não habilita distribuição nem publicação. Teste local: `node --test tests/ctfl-video-redirect.test.mjs`.
