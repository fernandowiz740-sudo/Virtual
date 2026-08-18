import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// API: Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    exchangeRateUsdToMzn: 66,
    timestamp: new Date().toISOString()
  });
});

// Helper to generate strictly alphanumeric 11-character reference required by M-Pesa/Paymoz
function generatePaymozReference(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let ref = '';
  for (let i = 0; i < 11; i++) {
    ref += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return ref;
}

// API: Paymoz Direct Payment Endpoint (Mozambique M-Pesa / e-Mola)
app.post('/api/paymoz/direct', async (req, res) => {
  try {
    const {
      amount, // In MT (Meticais)
      amountUsd, // In USD
      reference,
      method = 'MPESA',
      customerPhone,
      description = 'Recarga de Saldo',
      callbackUrl
    } = req.body;

    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Valor inválido para a transação em Meticais.'
      });
    }

    if (method && method.toUpperCase() === 'EMOLA') {
      return res.status(400).json({
        success: false,
        error: 'O método e-Mola (Movitel) está temporariamente indisponível no gateway. Por favor, utilize M-Pesa (Vodacom).'
      });
    }

    if (!customerPhone) {
      return res.status(400).json({
        success: false,
        error: 'Número de telefone do cliente (M-Pesa/e-Mola) é obrigatório.'
      });
    }

    // Clean phone number: Ensure Mozambique international format (2588XXXXXXXX)
    let cleanPhone = customerPhone.replace(/\D/g, '');
    if (cleanPhone.length === 9 && /^[8][2-7]/.test(cleanPhone)) {
      cleanPhone = `258${cleanPhone}`;
    }

    if (!/^2588[2-7]\d{7}$/.test(cleanPhone)) {
      return res.status(400).json({
        success: false,
        error: 'Formato de número inválido. Informe um número de Moçambique válido com 9 dígitos (ex: 84XXXXXXX ou 85/86/87).'
      });
    }

    const paymozApiKey = process.env.PAYMOZ_API_KEY || 'paymoz_live_d94f5dd3abf4296f9136ec415700fcf9446ae8f8f75b63c2f11f76b26236fe87';
    
    // M-Pesa requires clean alphanumeric reference with 11 characters (no underscores or special chars)
    let txRef = (reference || '').replace(/[^a-zA-Z0-9]/g, '');
    if (!txRef || txRef.length < 8 || txRef.length > 16) {
      txRef = generatePaymozReference();
    }

    const defaultCallback = callbackUrl || process.env.PAYMOZ_CALLBACK_URL || 'https://seu-site.com/webhook';

    const payload = {
      amount: Math.round(Number(amount)),
      reference: txRef,
      method: method.toUpperCase() === 'EMOLA' ? 'EMOLA' : 'MPESA',
      customerPhone: cleanPhone,
      callbackUrl: defaultCallback,
      description: (description || 'Recarga de Saldo').substring(0, 40)
    };

    console.log('[Paymoz] Initiating real direct payment:', {
      ...payload,
      customerPhone: cleanPhone.substring(0, 6) + '****'
    });

    const paymozResponse = await fetch('https://paymozapi.saphirat.co.mz/api/v1/payments/direct', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${paymozApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const responseData: any = await paymozResponse.json().catch(() => ({}));

    console.log('[Paymoz] Response status:', paymozResponse.status, responseData);

    if (!paymozResponse.ok || responseData.status === 'error' || responseData.status === 'FAILED') {
      const code = responseData.code || responseData.data?.code;
      const rawMsg = responseData.message || responseData.data?.failureReason || responseData.error || '';
      
      let userFriendlyError = rawMsg;
      if (code === 'INS-21' || rawMsg.includes('Parameter validations failed')) {
        userFriendlyError = 'Validação de parâmetros no M-Pesa. Verifique se o número pertence à operadora selecionada (Vodacom para M-Pesa, Movitel para e-Mola) e está ativo.';
      } else if (code === 'INS-9' || rawMsg.includes('Tempo limite')) {
        userFriendlyError = 'Tempo limite esgotado: O prompt de autorização foi enviado ao celular, mas o PIN M-Pesa não foi digitado a tempo. Tente novamente.';
      } else if (code === 'INS-1' || rawMsg.includes('PIN')) {
        userFriendlyError = 'Transação cancelada ou PIN incorreto digitado no celular.';
      } else if (code === 'INS-2006' || rawMsg.includes('Saldo insuficiente')) {
        userFriendlyError = 'Saldo insuficiente na sua conta M-Pesa/e-Mola para cobrir esta recarga.';
      } else if (rawMsg.includes('already exists')) {
        userFriendlyError = 'Referência duplicada detectada. Uma nova referência única foi gerada, tente novamente.';
      }

      return res.status(paymozResponse.status || 400).json({
        success: false,
        status: paymozResponse.status,
        error: userFriendlyError || 'Falha ao processar pagamento com Paymoz M-Pesa.',
        code: code,
        details: responseData
      });
    }

    return res.json({
      success: true,
      status: responseData.status || 'COMPLETED',
      message: 'Solicitação M-Pesa enviada com sucesso ao seu celular!',
      reference: txRef,
      amountMt: payload.amount,
      amountUsd: amountUsd || (payload.amount / 66).toFixed(2),
      customerPhone: cleanPhone,
      paymozData: responseData
    });
  } catch (error: any) {
    console.error('[Paymoz] Error executing direct payment:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Erro interno ao conectar ao gateway Paymoz M-Pesa.'
    });
  }
});

// Start Vite middleware or static serving
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CTIA Banking Server running on port ${PORT}`);
  });
}

startServer();
