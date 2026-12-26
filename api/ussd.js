import { createClient } from '@supabase/supabase-js';

const supabase = process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
  ? createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false }
    })
  : null;

const CON = (message) => `CON ${message}`;
const END = (message) => `END ${message}`;

function renderMenu(input) {
  const parts = String(input || '').split('*').filter(Boolean);
  if (parts.length === 0) {
    return CON('Bem-vindo ao PayGo!\n1. Comprar recarga\n2. Criar cartão virtual\n3. Suporte');
  }

  if (parts[0] === '1' && parts.length === 1) {
    return CON('Escolha a operadora\n1. Vodacom\n2. Movitel\n0. Voltar');
  }
  if (parts[0] === '1' && parts[1] === '0' && parts.length === 2) {
    return CON('Bem-vindo ao PayGo!\n1. Comprar recarga\n2. Criar cartão virtual\n3. Suporte');
  }
  if (parts[0] === '1' && parts.length === 2 && ['1','2'].includes(parts[1])) {
    return CON(`Recarga ${parts[1] === '1' ? 'Vodacom' : 'Movitel'}\nIntroduza o número de destino:`);
  }
  if (parts[0] === '1' && parts.length === 3 && ['1','2'].includes(parts[1])) {
    if (!/^8[2-7]\d{7}$/.test(parts[2])) {
      return CON('Número inválido. Introduza um número moçambicano válido (9 dígitos):');
    }
    return CON('Escolha o valor em MT\n1. 50 MT\n2. 100 MT\n3. 200 MT\n4. Outro valor');
  }
  if (parts[0] === '1' && parts.length === 4 && ['1','2'].includes(parts[1])) {
    if (parts[3] === '4') return CON('Introduza o valor em MT (10 a 5000):');
    const amounts = { '1': 50, '2': 100, '3': 200 };
    if (!amounts[parts[3]]) return END('Opção inválida.');
    return CON(`Valor: ${amounts[parts[3]]} MT\n1. M-Pesa\n2. e-Mola\n0. Cancelar`);
  }
  if (parts[0] === '1' && parts.length === 5 && parts[3] === '4') {
    const amount = Number(parts[4]);
    if (!Number.isInteger(amount) || amount < 10 || amount > 5000) {
      return CON('Valor inválido. Introduza um valor entre 10 e 5000 MT:');
    }
    return CON(`Valor: ${amount} MT\n1. M-Pesa\n2. e-Mola\n0. Cancelar`);
  }
  if (parts[0] === '1' && ((parts.length === 5 && parts[3] !== '4') || (parts.length === 6 && parts[3] === '4'))) {
    const method = parts.at(-1);
    if (method === '0') return END('Pedido cancelado.');
    if (!['1','2'].includes(method)) return END('Opção inválida.');
    return END('O menu está em testes. Pagamentos e entrega de recargas ainda não estão ativados. Não efectue pagamentos por esta sessão.');
  }
  if (parts[0] === '2' && parts.length === 1) {
    return END('Para criar o teu cartão virtual, contacta o PayGo: 880009963.');
  }
  if (parts[0] === '3' && parts.length === 1) {
    return END('Suporte PayGo: 880009963. Contacta-nos para assistência.');
  }
  return END('Opção inválida. Marca novamente *384*7552#.');
}

async function readForm(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    return Object.fromEntries(new URLSearchParams(req.body));
  }
  const chunks = [];
  for await (const chunk of req) chunks.push(Buffer.from(chunk));
  return Object.fromEntries(new URLSearchParams(Buffer.concat(chunks).toString('utf8')));
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).send('END Método não permitido.');
  }

  try {
    const body = await readForm(req);
    const { sessionId, serviceCode, phoneNumber, text = '' } = body;

    if (!sessionId || !serviceCode || !phoneNumber) {
      return res.status(200).send(END('Pedido USSD incompleto.'));
    }

    const response = renderMenu(text);

    if (supabase) {
      const { error } = await supabase.from('ussd_sessions').upsert({
        session_id: String(sessionId),
        phone_number: String(phoneNumber),
        service_code: String(serviceCode),
        input_text: String(text),
        response,
        updated_at: new Date().toISOString()
      }, { onConflict: 'session_id' });
      if (error) console.error('USSD session logging failed:', error.message);
    }

    console.info('PayGo USSD session', {
      sessionId: String(sessionId),
      phoneNumber: String(phoneNumber),
      text: String(text)
    });
    return res.status(200).send(response);
  } catch (error) {
    console.error('PayGo USSD callback error:', error);
    return res.status(200).send(END('Serviço temporariamente indisponível. Tente novamente.'));
  }
}
