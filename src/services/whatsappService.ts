// services/whatsappService.ts
import makeWASocket, { DisconnectReason, useMultiFileAuthState } from '@whiskeysockets/baileys';
import pino from 'pino';
import { ContactFormData } from '../types';

let sock: any = null;

const connectWhatsApp = async () => {
  const { state, saveCreds } = await useMultiFileAuthState('./auth_info');
  
  sock = makeWASocket({
    auth: state,
    printQRInTerminal: true,
    logger: pino({ level: 'silent' }),
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect } = update;
    if (connection === 'close') {
      const shouldReconnect = (lastDisconnect?.error as Boom)?.output?.statusCode !== DisconnectReason.loggedOut;
      console.log('WhatsApp connection closed:', lastDisconnect?.error, 'Reconnecting:', shouldReconnect);
      if (shouldReconnect) connectWhatsApp();
    }
  });
};

export const sendWhatsAppNotification = async (formData: ContactFormData) => {
  if (!sock) await connectWhatsApp();
  
  const ownerNumber = process.env.OWNER_WHATSAPP || '+919xxxxxxxxx'; // Your number
  const message = `🚀 *NEW PROJECT LEAD*\n\n` +
    `👤 *${formData.name}*\n` +
    `📧 ${formData.email}\n` +
    `${formData.company ? `🏢 ${formData.company}\n` : ''}` +
    `💰 ${formData.budget || 'Not specified'}\n` +
    `⏰ ${formData.timeline || 'Not specified'}\n\n` +
    `💬 *Message:*\n${formData.message}\n\n` +
    `Reply from here!`;

  await sock.sendMessage(ownerNumber + '@s.whatsapp.net', { text: message });
  console.log(`✅ WhatsApp sent to ${ownerNumber}`);
};
