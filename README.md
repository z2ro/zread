# zread

MVP de leitura dinâmica em React + TypeScript. O usuário cola um texto, lê em modo RSVP, ajusta velocidade e fonte, alterna tema, acompanha progresso e salva textos/resumos no `localStorage`.

## Como rodar

```bash
npm install
npm run dev
```

## Importação de PDF

Na tela inicial, use **Importar PDF** para selecionar um arquivo `.pdf` local. A extração acontece inteiramente no navegador com `pdfjs-dist`: o arquivo é lido como `ArrayBuffer`, cada página é processada com `getTextContent()` e o texto extraído preenche automaticamente o editor e o título com o nome do arquivo. O worker do PDF.js é carregado pelo Vite via `pdfjs-dist/build/pdf.worker.mjs?url`, e o console registra versão do PDF.js, URL do worker, nome/tamanho do arquivo, quantidade de páginas e caracteres extraídos para facilitar diagnóstico.

Limitações atuais:

- PDFs escaneados ou baseados em imagem não têm texto extraível sem OCR.
- Arquivos protegidos por senha ou corrompidos podem falhar na leitura.
- Não há upload, backend, OCR ou visualizador completo de PDF neste MVP.

## Como rodar com Docker Compose

```bash
docker compose up --build
```

Depois de subir o container, acesse:

```text
http://localhost:5173
```

O container expõe a porta `5173` e inicia o Vite com `npm run dev -- --host 0.0.0.0` para aceitar conexões externas ao container.

## Scripts

- `npm run dev`: inicia o servidor Vite em modo desenvolvimento.
- `npm run build`: valida TypeScript e gera o build de produção.
- `npm run lint`: executa ESLint.
- `npm run preview`: serve o build gerado localmente.
