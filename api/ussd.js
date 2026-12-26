const CON = (message) => `CON ${message}`;
const END = (message) => `END ${message}`;

function getInput(body) {
  const text = typeof body?.text === 'string' ? body.text : '';
  const parts = text.split('*').filter(Boolean);

  if (parts.length === 0) {
    return CON('Bem-vindo ao PayGo!\n1. Comprar recarga\n2. Criar cartão virtual\n3. Suporte');
  }

  if (parts[0] === '1' && parts.length === 1) {
    return CON('Escolha a operadora\n1. Vodacom\n2. Movitel\n0. Voltar');
  }

  if (parts[0] === '1' && parts.length === 2 && parts[1] === '0') {
    return CON('Bem-vindo ao PayGo!\n1. Comprar recarga\n2. Criar cartão virtual\n3. Suporte');
  }

  if (parts[0] === '1' && parts.length === 2 && ['1', '2'].includes(parts[1])) {
    const operator = parts[1] === '1' ? 'Vodacom' : 'Movitel';
    return CON(`Recarga ${operator}\nIntroduza o número de destino (9 dígitos):`);
  }

  if (parts[0] === '1' && parts.length === 3 && ['1', '2'].includes(parts[1])) {
    if (!/^8[2-7][0-9]{7}$/.test(parts[2])) {
      return CON('Número inválido. Introduza um número moçambicano de 9 dígitos:');
    }
    return CON('Escolha o valor em MT\n1. 50 MT\n2. 100 MT\n3. 200 MT\n4. Outro valor');
  }

  if (parts[0] === '1' && parts.length === 4 && ['1', '2'].includes(parts[1])) {
    if (parts[3] === '4') return CON('Introduza o valor em MT (10 a 5000):');
    const amounts = { '1': 50, '2': 100, '3': 200 };
    if (!amounts[parts[3]]) return END('Opção inválida.');
    return CON(`Valor: ${amounts[parts[3]]} MT\nEscolha o pagamento\n1. M-Pesa\n2. e-Mola\n0. Cancelar`);
  }

  if (parts[0] === '1' && parts.length === 5 && parts[3] === '4') {
    const amount = Number(parts[4]);
    if (!Number.isInteger(amount) || amount < 10 || amount > 5000) {
      return CON('Valor inválido. Introduza um valor entre 10 e 5000 MT:');
    }
    return CON(`Valor: ${amount} MT\nEscolha o pagamento\n1. M-Pesa\n2. e-Mola\n0. Cancelar`);
  }

  if (parts[0] === '1' && ((parts.length === 5 && parts[3] !== '4') || (parts.length === 6 && parts[3] === '4'))) {
    if (parts.at(-1) === '0') return END('Pedido cancelado.');
    return END('Obrigado. O serviço de pagamentos está em preparação. Não efectue pagamentos nesta fase.');
  }

  if (parts[0] === '2' && parts.length === 1) {
    return END('Para criar o teu cartão virtual, contacta o PayGo: 880009963.');
  }

  if (parts[0] === '3' && parts.length === 1) {
    return END('Suporte PayGo: 880009963. Estamos disponíveis para ajudar.');
  }

  return END('Opção inválida. Marca novamente *384*7552#.');
}

async function parseBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    return Object.fromEntries(new URLSearchParams(req.body));
  }
  let raw = '';
  for await (const chunk of req) raw += chunk.toString();
  return Object.fromEntries(new URLSearchParams(raw));
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).send('END Método não permitido.');
  }

  try {
    const body = await parseBody(req);
    const result = getInput(body);

    console.log('PayGo USSD callback received', {
      hasSessionId: Boolean(body.sessionId),
      hasServiceCode: Boolean(body.serviceCode),
      hasPhoneNumber: Boolean(body.phoneNumber),
      text: String(body.text || '')
    });

    return res.status(200).send(result);
  } catch (error) {
    console.error('PayGo USSD callback failure:', error?.message || error);
    return res.status(200).send(END('Serviço temporariamente indisponível. Tente novamente.'));
  }
}
