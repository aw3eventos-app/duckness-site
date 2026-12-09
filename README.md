# Duckness · site institucional

Landing page única do Duckness (W3 · Wee Estúdio), para vender e servir de portfólio. É um site estático, feito só com HTML, CSS e JS, sem build: basta abrir o `index.html` no navegador.

## Estrutura

```
index.html            página única (topo animado, o que é, como funciona, recursos, no dia, quem somos, cases, contato)
css/site.css          estilos, pensados primeiro para o celular (cores e fontes da marca em :root)
js/site.js            menu, abas, textura do topo (canvas), animações ao rolar e formulário (o destino do envio fica no topo do arquivo)
assets/telas/         prints reais do protótipo V1, com dados de exemplo
assets/img/           logos, ícones e imagem de compartilhamento (og-duckness.jpg, 1200×630)
assets/pato/          mascote, usado só no contato e no 404
404.html, robots.txt, sitemap.xml, site.webmanifest
preparar-github.sh    gera a pasta pronta para subir no GitHub
```

## O que ainda está pendente

- **Cases e depoimentos:** os blocos estão marcados como "Exemplo · a preencher". Troque pelos reais, e não publique exemplos como se fossem reais.
- **Quem somos:** a caixa "A preencher" pede a história da W3 · Wee Estúdio.
- **Formulário:** não envia nada até `FORM.ENDPOINT` ser preenchido em `js/site.js` (por exemplo, com um formulário do Formspree). Os campos e os perfis ainda precisam ser aprovados.
- **Domínio:** o marcador `__DOMINIO__` (canonical, Open Graph e sitemap) é trocado pelo `preparar-github.sh`.

## Publicar (GitHub Pages + domínio no GoDaddy)

1. Gere a pasta: `sh preparar-github.sh seudominio.com.br`. Ela sai em `../Duckness-Site-GitHub`, com o arquivo `CNAME`.
2. No GitHub da W3, crie um repositório (por exemplo `duckness-site`). Em **Add file → Upload files**, arraste **o conteúdo** da pasta, não a pasta em si, e faça o commit.
3. Em **Settings → Pages**, escolha **Deploy from a branch**, branch `main` e pasta `/ (root)`. Em **Custom domain**, confira o domínio e, depois que o DNS propagar, marque **Enforce HTTPS**.
4. No **GoDaddy → Meus produtos → DNS** do domínio:
   - Apague os registros `A` com nome `@` que apontam para a página "estacionada" do GoDaddy.
   - Crie 4 registros **A**, nome `@`, com os valores `185.199.108.153`, `185.199.109.153`, `185.199.110.153` e `185.199.111.153`.
   - (Opcional, IPv6) Crie 4 registros **AAAA**, nome `@`, com `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153` e `2606:50c0:8003::153`.
   - Crie 1 registro **CNAME**, nome `www`, com o valor `NOME-DA-CONTA.github.io` (a conta ou organização dona do repositório).
   - Desligue o "Encaminhamento de domínio" (forwarding), se estiver ativo.
5. A propagação leva de minutos a algumas horas. Depois disso, o site abre no domínio com HTTPS.

Para atualizar, rode o script de novo e suba os arquivos alterados pelo navegador (Upload files substitui os de mesmo nome).

**Alternativas:** Netlify ou Vercel (arrastar a pasta, com DNS parecido), ou Render (Static Site ligado ao repositório, como o BomberWee). Para um site estático, o GitHub Pages é o mais simples e sai de graça.

## Modo "em breve" (antes do lançamento)

`sh preparar-github.sh duckness.com.br previa` monta a pasta com:
- **na raiz:** a página `em-breve.html` (logo + "Em breve");
- **em `/previa/`:** o site completo, fora do Google (noindex e robots).

Para lançar, gere sem o segundo argumento e suba de novo.
