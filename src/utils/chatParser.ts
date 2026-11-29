export interface ParsedChatMessage {
  id: string;
  dateStr: string;
  dateLabel: string;
  isoNumber: number;
  timeStr: string;
  senderRaw: string;
  senderRole: 'adil' | 'sehrish' | 'other';
  senderDisplay: string;
  body: string;
  kind: 'text' | 'image' | 'sticker' | 'deleted' | 'empty';
}

const MSG_LINE_REGEX =
  /^(\d{2}\/\d{2}\/\d{4}),\s*(\d{1,2}:\d{2}[\s\u202f]+[ap]m)\s+-\s+([^:]+):\s?(.*)$/i;

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function formatDateLabel(dateStr: string): string {
  const [ddStr, mmStr, yyyyStr] = dateStr.split('/');
  const dd = Number(ddStr);
  const mm = Number(mmStr);
  const monthName = MONTH_NAMES[mm - 1] || mmStr;
  return `${String(dd).padStart(2, '0')} ${monthName} ${yyyyStr}`;
}

function classifyBody(rawBody: string): { body: string; kind: ParsedChatMessage['kind'] } {
  const trimmed = rawBody.trim();
  if (!trimmed) {
    return { body: 'Media or call log', kind: 'empty' };
  }
  if (/^IMG-.*\(file attached\)$/i.test(trimmed)) {
    return { body: trimmed.replace(/\s*\(file attached\)$/i, ''), kind: 'image' };
  }
  if (/^STK-.*\(file attached\)$/i.test(trimmed)) {
    return { body: trimmed.replace(/\s*\(file attached\)$/i, ''), kind: 'sticker' };
  }
  if (
    trimmed === 'This message was deleted' ||
    trimmed === 'You deleted this message'
  ) {
    return { body: trimmed, kind: 'deleted' };
  }
  return { body: rawBody, kind: 'text' };
}

function classifySender(
  senderRaw: string,
  husbandName: string,
  wifeName: string
): { role: ParsedChatMessage['senderRole']; display: string } {
  const s = senderRaw.trim();
  if (s === '🥀' || s.toLowerCase().includes('adil')) {
    return { role: 'adil', display: husbandName };
  }
  if (
    s.toLowerCase().includes('talib') ||
    s.toLowerCase().includes('sehrish') ||
    s.includes('❤️')
  ) {
    return { role: 'sehrish', display: wifeName };
  }
  return { role: 'other', display: s };
}

/**
 * Parses a WhatsApp chat export and returns messages from `minDateIso` (default 20251201 = 01 Dec 2025) onward.
 */
export function parseWhatsAppChatFromDate(
  rawText: string,
  minDateIso = 20251201,
  husbandName = 'Adil',
  wifeName = 'Sehrish'
): ParsedChatMessage[] {
  const lines = rawText.split(/\r?\n/);
  const result: ParsedChatMessage[] = [];
  let collectingContinuations = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const match = line.match(MSG_LINE_REGEX);

    if (match) {
      const [, dateStr, rawTime, rawSender, rawBody] = match;
      const [dd, mm, yyyy] = dateStr.split('/').map(Number);
      const isoNumber = yyyy * 10000 + mm * 100 + dd;

      if (isoNumber >= minDateIso) {
        collectingContinuations = true;
        const { body, kind } = classifyBody(rawBody);
        const { role, display } = classifySender(rawSender, husbandName, wifeName);

        result.push({
          id: `msg-${i}-${isoNumber}`,
          dateStr,
          dateLabel: formatDateLabel(dateStr),
          isoNumber,
          timeStr: rawTime.replace(/\u202f/g, ' '),
          senderRaw: rawSender.trim(),
          senderRole: role,
          senderDisplay: display,
          body,
          kind,
        });
      } else {
        collectingContinuations = false;
      }
    } else if (collectingContinuations && result.length > 0 && line.trim() !== '') {
      const prev = result[result.length - 1];
      prev.body = `${prev.body}\n${line}`;
      if (prev.kind === 'empty') {
        prev.kind = 'text';
      }
    }
  }

  return result;
}
