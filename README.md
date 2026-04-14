# Lecionário IELB + API.Bible

MVP em PT-BR com:
- leituras **diárias** e de **culto/festa**,
- referência + texto completo (via API.Bible),
- traduções **ARA**, **NAA** e **NTLH**,
- painel web responsivo,
- widget embutível por script e por URL,
- exportação para PDF litúrgico e compartilhamento via WhatsApp.

## Rodar localmente

```bash
npm install
API_BIBLE_KEY="sua-chave" npm run dev
```

Abra: `http://localhost:3000`

## Endpoints

- `GET /api/reading?date=YYYY-MM-DD&type=daily|service&translation=ARA|NAA|NTLH`
- `POST /api/export/pdf`

## Widget

### Opção 1: por script

```html
<script
  src="https://SEU_DOMINIO/widget.js"
  data-date="2026-04-14"
  data-type="daily"
  data-translation="ARA"
  data-height="520"
></script>
```

### Opção 2: por URL (iframe direto)

```html
<iframe
  src="https://SEU_DOMINIO/widget.html?date=2026-04-14&type=service&translation=NAA"
  width="100%"
  height="520"
></iframe>
```

## Observação sobre leituras IELB

Nesta base inicial, as referências de leitura estão em fallback para permitir avanço técnico rápido.
O próximo passo é integrar o coletor oficial do conteúdo em `https://ielb.org.br/tempo-da-igreja` para preencher as referências do calendário litúrgico automaticamente.
