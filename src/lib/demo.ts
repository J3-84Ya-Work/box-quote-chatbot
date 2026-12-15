/**
 * Demo backend: the production bot is an LLM that extracts carton specs from free text and
 * prices them on a .NET costing engine. Here a regex extractor and a simplified costing
 * formula stand in for both, in the browser. Sessions live in localStorage.
 */
import type { AxiosAdapter, InternalAxiosRequestConfig } from 'axios';
import type { BotResponse, MessageDto, SessionDto } from '@/types';

type Spec = { length?: number; width?: number; height?: number; quantity?: number; frontColors?: number; paperQuality?: string; boxStyle?: string; finishingType?: string };
type Sess = SessionDto & { spec: Spec };

const KEY = 'quote-demo-sessions';
const load = (): Sess[] => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };
const save = (s: Sess[]) => localStorage.setItem(KEY, JSON.stringify(s.slice(0, 30)));
let mid = Date.now();
const now = () => new Date().toISOString();
const msg = (senderType: 'User' | 'Bot', messageText: string, extra: Partial<MessageDto> = {}): MessageDto => ({ messageId: ++mid, senderType, messageText, messageType: 'Text', sentAt: now(), ...extra });

const GREETING = "Hi! I can price a corrugated box for you. Tell me the size (L × W × H in mm), quantity and number of colours, e.g. **\"RSC box 300x200x150 mm, 2000 pcs, 2 colours, 3 ply\"**.";

function extract(text: string, s: Spec): Spec {
  const t = text.toLowerCase().replace(/,/g, '');
  const dim = t.match(/(\d+(?:\.\d+)?)\s*[x×*]\s*(\d+(?:\.\d+)?)\s*[x×*]\s*(\d+(?:\.\d+)?)\s*(mm|cm|inch|in)?/);
  if (dim) { const k = dim[4] === 'cm' ? 10 : dim[4]?.startsWith('in') ? 25.4 : 1; [s.length, s.width, s.height] = [+dim[1] * k, +dim[2] * k, +dim[3] * k].map((v) => Math.round(v)); }
  const qty = t.match(/(\d+(?:\.\d+)?)\s*(k|lakh|lac)?\s*(pcs|pieces|boxes|nos|qty|units|cartons)/) || t.match(/(?:qty|quantity)\s*[:=]?\s*(\d+(?:\.\d+)?)\s*(k|lakh|lac)?/);
  if (qty) s.quantity = Math.round(+qty[1] * (qty[2] === 'k' ? 1000 : qty[2] ? 100000 : 1));
  const col = t.match(/(\d)\s*(?:colou?rs?|clr|c\b)/) || (t.includes('cmyk') ? ['', '4'] : null);
  if (col) s.frontColors = +col[1];
  for (const [re, v] of [[/duplex/, 'Duplex 300 GSM'], [/kraft/, 'Kraft 250 GSM'], [/sbs|fbb|ivory/, 'FBB / SBS 350 GSM'], [/3\s*ply|corrugat/, '3-ply corrugated'], [/5\s*ply/, '5-ply corrugated']] as const) if (re.test(t)) s.paperQuality = v;
  for (const [re, v] of [[/tuck/, 'Reverse tuck end'], [/crash|lock\s*bottom/, 'Crash-lock bottom'], [/rsc|regular slotted/, 'RSC'], [/tray/, 'Tray with lid'], [/sleeve/, 'Sleeve']] as const) if (re.test(t)) s.boxStyle = v;
  for (const [re, v] of [[/matt?e?/, 'Matt lamination'], [/gloss/, 'Gloss lamination'], [/uv/, 'Spot UV'], [/foil/, 'Foil stamping']] as const) if (re.test(t)) s.finishingType = v;
  return s;
}

function quote(s: Required<Pick<Spec, 'length' | 'width' | 'height' | 'quantity'>> & Spec, n: number) {
  const { length: L, width: W, height: H, quantity: Q } = s;
  const corr = /ply|corrugat/i.test(s.paperQuality ?? '');
  // corrugated: RSC blank, board cut to blank size (1 up); folding cartons: RTE blank nested on a 1020×720 sheet
  const blankW = corr ? 2 * (L + W) + 35 : 2 * (L + W) + 15, blankH = corr ? H + W + 6 : H + 2 * W + 10;
  const sheet = corr ? [blankW + 10, blankH + 10] : [1020, 720];
  const ups = corr ? 1 : Math.max(1, Math.floor(sheet[0] / blankW) * Math.floor(sheet[1] / blankH), Math.floor(sheet[0] / blankH) * Math.floor(sheet[1] / blankW));
  const sheets = Math.ceil((Q / ups) * 1.04) + (corr ? 20 : 50);            // 4% wastage + make-ready
  const gsm = corr ? (/5\s*-?ply/i.test(s.paperQuality ?? '') ? 800 : 480) : +(s.paperQuality?.match(/(\d{3})/)?.[1] ?? 300);
  const boardKg = (sheets * (sheet[0] * sheet[1]) / 1e6 * gsm) / 1000;
  const board = boardKg * (corr ? 42 : s.paperQuality?.includes('FBB') ? 95 : 68);
  const print = (s.frontColors ?? 4) * (corr ? 600 : 900) + sheets * (corr ? 0.2 : 0.35) * (s.frontColors ?? 4);
  const finish = s.finishingType ? sheets * (sheet[0] * sheet[1]) / 1e6 * 4.5 : 0;
  const convert = 2500 + Q * 0.18;                                           // die-cut + fold-glue
  const sub = board + print + finish + convert, profit = sub * 0.15, freight = Q * 0.12, total = sub + profit + freight;
  const per1000 = (x: number) => Math.round((x / Q) * 1000 * 100) / 100;
  return {
    quotationNumber: `QT-26-${String(n).padStart(4, '0')}`, jobName: `${s.boxStyle ?? 'Carton'} ${L}×${W}×${H} mm`, customerName: 'Demo customer',
    quantity: Q, unitCost: Math.round((total / Q) * 100) / 100, costPer1000: per1000(total), grandTotal: Math.round(total), currencySymbol: '₹',
    sheetSize: `${sheet[0]} × ${sheet[1]} mm`, ups, requiredSheets: sheets,
    costBreakdown: { boardCost: per1000(board), otherMaterialCost: per1000(finish), conversionCost: per1000(print + convert), profit: per1000(profit), freightCost: per1000(freight), totalCostPer1000: per1000(total) },
  };
}

function reply(sess: Sess, text: string): BotResponse {
  const t = text.trim().toLowerCase();
  const usage = undefined;
  const s = sess.spec;
  if (/^(confirm|yes|ok|proceed|generate)/.test(t) && s.length && s.quantity) {
    const q = quote(s as never, load().length + 1);
    return { text: `Here is your quotation: ₹${q.costPer1000.toLocaleString('en-IN')} per 1,000 (${q.ups} up${q.ups > 1 ? 's' : ''} on a ${q.sheetSize} sheet).`, messageType: 'QuotationCard', structuredData: q, newState: 'QuoteDelivered', suggestedActions: ['Change quantity to 10000', 'Add matt lamination'], tokenUsage: usage };
  }
  if (/^(modify|change|edit)$/.test(t)) return { text: 'Sure. Tell me what to change, e.g. "make it 150x100x50" or "2 colours".', messageType: 'Text', newState: 'ProcessingChanges', suggestedActions: [], tokenUsage: usage };
  extract(text, s);
  const missing = [!s.length && 'Size (L × W × H)', !s.quantity && 'Quantity', s.frontColors === undefined && 'Number of colours'].filter(Boolean) as string[];
  if (missing.length) {
    return { text: `Got it so far${s.length ? `: ${s.length}×${s.width}×${s.height} mm` : ''}${s.quantity ? `, ${s.quantity.toLocaleString('en-IN')} pcs` : ''}.\nI still need: **${missing.join(', ')}**.`, messageType: 'Text', newState: 'AskingMissingInfo', suggestedActions: missing.includes('Quantity') ? ['5000 pcs', '10000 pcs'] : missing.includes('Number of colours') ? ['4 colours', '2 colours'] : ['120x80x40 mm'], tokenUsage: usage };
  }
  s.paperQuality ??= '3-ply corrugated'; s.boxStyle ??= 'RSC';
  const lines = [`**Box style:** ${s.boxStyle}`, `**Size:** ${s.length} × ${s.width} × ${s.height} mm`, `**Board:** ${s.paperQuality}`, `**Printing:** ${s.frontColors} colour${s.frontColors === 1 ? '' : 's'}`, `**Finish:** ${s.finishingType ?? 'None'}`, `**Quantity:** ${s.quantity!.toLocaleString('en-IN')} pcs`];
  return { text: `Please check the specification:\n\n${lines.join('\n')}`, messageType: 'SpecificationCard', structuredData: { ...s, isComplete: true, missingFields: [], SuggestedActions: ['CONFIRM', 'MODIFY'] }, newState: 'ConfirmingSpecs', suggestedActions: ['CONFIRM', 'MODIFY'], tokenUsage: usage };
}

export const demoAdapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
  const method = (config.method || 'get').toLowerCase();
  const path = (config.url || '').replace(/^https?:\/\/[^/]+/, '').replace(/^\/api\/chat/, '').split('?')[0];
  const body = typeof config.data === 'string' ? JSON.parse(config.data || '{}') : config.data;
  await new Promise((r) => setTimeout(r, method === 'post' && path === '/messages' ? 700 : 80));
  const all = load();
  const ok = (data: unknown) => ({ data, status: 200, statusText: 'OK', headers: {}, config });
  if (method === 'post' && path === '/sessions') {
    const s: Sess = { sessionId: all.length + 1, sessionGuid: crypto.randomUUID(), conversationState: 'Greeting', messageCount: 1, isActive: true, createdAt: now(), lastMessageAt: now(), lastMessagePreview: 'New quote', messages: [msg('Bot', GREETING, { suggestedActions: ['RSC box 300x200x150 mm, 2000 pcs, 2 colours, 3 ply'] })], spec: {} };
    save([s, ...all]); return ok(s);
  }
  if (method === 'get' && path === '/sessions') return ok({ sessions: all, totalCount: all.length, page: 1, pageSize: 20 });
  const one = path.match(/^\/sessions\/([^/]+)(\/messages)?$/);
  if (method === 'get' && one) { const s = all.find((x) => x.sessionGuid === one[1]); return one[2] ? ok(s?.messages ?? []) : ok(s); }
  if (method === 'post' && path === '/messages') {
    const s = all.find((x) => x.sessionGuid === body.sessionGuid)!;
    const userMessage = msg('User', body.message); const botResponse = reply(s, body.message);
    s.messages.push(userMessage, msg('Bot', botResponse.text, { messageType: botResponse.messageType, structuredData: botResponse.structuredData, suggestedActions: botResponse.suggestedActions }));
    Object.assign(s, { conversationState: botResponse.newState, messageCount: s.messages.length, lastMessageAt: now(), lastMessagePreview: body.message.slice(0, 60) });
    save(all); return ok({ userMessage, botResponse });
  }
  if (path === '/upload') {
    const botResponse: BotResponse = { text: 'File reading runs on the private API. Type the specification instead, e.g. "300x200x150 mm, 2000 pcs, 2 colours".', messageType: 'Text', newState: 'CollectingSpecs', suggestedActions: [] };
    return ok({ success: true, fileName: '', fileType: '', extractedCharacters: 0, userMessage: msg('User', 'Uploaded a file'), botResponse });
  }
  if (path === '/upload/supported-types') return ok({ supportedTypes: [], displayText: 'Demo: file upload disabled', maxSizeMB: 0 });
  return ok({ status: 'healthy' });
};
