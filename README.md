# Colorimetria Fácil — clone estático

Clone estático da página de vendas https://colorimetriafacil.site/ (build original em Vite/React).

## Estrutura

- `index.html` — página (scripts de tracking do site original removidos)
- `assets/index-*.js`, `assets/index-*.css` — bundle da aplicação
- `assets/img/` — mockups e bônus
- `assets/folha-*.webp`, ícones, selo e favicon

## Rodar localmente

```bash
npx serve .
# ou
python -m http.server 8080
```

## Deploy

Pode ser publicado em qualquer hospedagem estática (Vercel, Netlify, GitHub Pages, Cloudflare Pages) — os caminhos são relativos.

## Observações

- Os scripts de rastreamento do site original (UTMify / pixel / eventos) foram removidos da `index.html`. Adicione os seus próprios pixels antes de rodar tráfego.
- Os links dos botões apontam para o checkout Hotmart do site original. Troque pelos seus links antes de publicar.
- Textos e imagens pertencem ao site original; use apenas se você tiver direito de uso.
