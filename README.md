# PayGo USSD

Backend independente para o canal USSD PayGo da Africa's Talking.

## Callback
- USSD: `POST /api/ussd`
- Health: `GET /api/health`
- Canal Sandbox informado: `*384*7552#`

## Menu atual
- Comprar recarga (Vodacom / Movitel)
- Criar cartão virtual: contacto 880009963
- Suporte: contacto 880009963

## Estado
O callback e o menu Sandbox são a primeira etapa. A recolha de pagamentos e a entrega automática de airtime permanecem desativadas até serem integradas APIs oficiais e testadas. O menu avisa o cliente para não pagar nesta fase.

## Deploy
1. Criar um projeto Supabase dedicado ao PayGo USSD.
2. Executar `supabase/schema.sql` no SQL Editor.
3. Importar este repositório na Vercel.
4. Configurar `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` como variáveis server-side.
5. Publicar e testar `/api/health`.
6. Atualizar o callback do canal Africa's Talking para `https://SEU-DEPLOYMENT/api/ussd`.

## Integrações ainda necessárias
- Fornecedor autorizado de airtime com suporte a Vodacom e Movitel.
- APIs oficiais de merchant M-Pesa e e-Mola.
- Verificação de assinatura/autenticidade dos webhooks.
- Idempotência, reconciliação e painel administrativo.
- Aprovação e ativação do código USSD de produção.
