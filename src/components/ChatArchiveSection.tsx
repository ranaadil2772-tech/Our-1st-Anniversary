import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Image as ImageIcon,
  MessageCircleHeart,
  Search,
  Smile,
  Upload,
  X,
} from 'lucide-react';
import { ParsedChatMessage, parseWhatsAppChatFromDate } from '../utils/chatParser';

interface ChatArchiveSectionProps {
  husbandName: string;
  wifeName: string;
  editMode: boolean;
}

const DEFAULT_CHAT_ASSET_PATH =
  './assets/aistudio/WhatsApp_Chat_with_Rana_Talib_Hussain_____1__471d0998.txt';
const CUSTOM_CHAT_STORAGE_KEY = 'adil_sehrish_dec1_chat_raw_v1';

export const ChatArchiveSection: React.FC<ChatArchiveSectionProps> = ({
  husbandName,
  wifeName,
  editMode,
}) => {
  const [rawChatText, setRawChatText] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedDate, setSelectedDate] = useState<string>('all');
  const [selectedSender, setSelectedSender] = useState<'all' | 'adil' | 'sehrish'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;

    const loadChat = async () => {
      setLoading(true);
      setLoadError(null);

      try {
        const savedCustom = window.localStorage.getItem(CUSTOM_CHAT_STORAGE_KEY);
        if (savedCustom && savedCustom.trim().length > 0) {
          if (active) {
            setRawChatText(savedCustom);
            setLoading(false);
          }
          return;
        }
      } catch {
        // Ignore localStorage read errors
      }

      try {
        const res = await fetch(DEFAULT_CHAT_ASSET_PATH);
        if (!res.ok) {
          throw new Error(`Unable to load chat transcript (${res.status})`);
        }
        const text = await res.text();
        if (active) {
          setRawChatText(text);
          setLoading(false);
        }
      } catch (err) {
        if (active) {
          setLoadError(
            err instanceof Error ? err.message : 'Unable to load chat archive.'
          );
          setLoading(false);
        }
      }
    };

    void loadChat();

    return () => {
      active = false;
    };
  }, []);

  const allDecMessages = useMemo(() => {
    if (!rawChatText) return [];
    return parseWhatsAppChatFromDate(rawChatText, 20251201, husbandName, wifeName);
  }, [rawChatText, husbandName, wifeName]);

  const uniqueDates = useMemo(() => {
    const seen = new Map<string, string>();
    for (const msg of allDecMessages) {
      if (!seen.has(msg.dateStr)) {
        seen.set(msg.dateStr, msg.dateLabel);
      }
    }
    return Array.from(seen.entries()).map(([dateStr, dateLabel]) => ({
      dateStr,
      dateLabel,
    }));
  }, [allDecMessages]);

  const filteredMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allDecMessages.filter((msg) => {
      if (selectedDate !== 'all' && msg.dateStr !== selectedDate) return false;
      if (selectedSender !== 'all' && msg.senderRole !== selectedSender) return false;
      if (q && !msg.body.toLowerCase().includes(q) && !msg.senderDisplay.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [allDecMessages, selectedDate, selectedSender, searchQuery]);

  const handleUploadChatTxt = async (file: File) => {
    try {
      const content = await file.text();
      const parsed = parseWhatsAppChatFromDate(content, 20251201, husbandName, wifeName);
      if (parsed.length === 0) {
        setLoadError('No messages from 01 December 2025 onward were found in this file.');
        return;
      }
      setLoadError(null);
      setRawChatText(content);
      try {
        window.localStorage.setItem(CUSTOM_CHAT_STORAGE_KEY, content);
      } catch {
        // Ignore storage quota warning
      }
    } catch {
      setLoadError('Could not read the selected chat text file.');
    }
  };

  const scrollToTop = () => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToBottom = () => {
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  };

  const renderMessageBubble = (msg: ParsedChatMessage, prevMsg?: ParsedChatMessage) => {
    const showDateDivider = !prevMsg || prevMsg.dateStr !== msg.dateStr;
    const isAdil = msg.senderRole === 'adil';

    return (
      <React.Fragment key={msg.id}>
        {showDateDivider && (
          <div className="sticky top-2 z-10 flex justify-center my-4">
            <span className="px-4 py-1 rounded-full bg-[#FFF8F3]/95 border border-[#B76E79]/35 text-[11px] font-medium tracking-wider uppercase text-[#650018] shadow-sm backdrop-blur-sm">
              {msg.dateLabel}
            </span>
          </div>
        )}

        <div className={`flex flex-col ${isAdil ? 'items-end' : 'items-start'}`}>
          <div
            className={`max-w-[85%] sm:max-w-[72%] rounded-2xl px-4 py-2.5 shadow-xs ${
              isAdil
                ? 'bg-[#650018] text-[#FFF8F3] rounded-br-sm'
                : 'bg-white text-[#2D0912] border border-[#B76E79]/30 rounded-bl-sm'
            }`}
          >
            <div className="flex items-center justify-between gap-4 mb-1">
              <span
                className={`text-[11px] font-semibold ${
                  isAdil ? 'text-[#E8C99B]' : 'text-[#A20D32]'
                }`}
              >
                {msg.senderDisplay}
              </span>
              <span
                className={`text-[10px] tabular-nums ${
                  isAdil ? 'text-[#FFF8F3]/65' : 'text-[#2D0912]/55'
                }`}
              >
                {msg.timeStr}
              </span>
            </div>

            {msg.kind === 'image' ? (
              <div className="flex items-center gap-2 text-xs italic opacity-90 py-0.5">
                <ImageIcon className="w-4 h-4 shrink-0" />
                <span>Photo shared ({msg.body})</span>
              </div>
            ) : msg.kind === 'sticker' ? (
              <div className="flex items-center gap-2 text-xs italic opacity-90 py-0.5">
                <Smile className="w-4 h-4 shrink-0" />
                <span>Sticker sent ({msg.body})</span>
              </div>
            ) : msg.kind === 'deleted' ? (
              <p className="text-xs italic opacity-70">{msg.body}</p>
            ) : msg.kind === 'empty' ? (
              <p className="text-xs italic opacity-70">Call / Voice note</p>
            ) : (
              <p className="text-sm leading-relaxed whitespace-pre-line break-words">
                {msg.body}
              </p>
            )}
          </div>
        </div>
      </React.Fragment>
    );
  };

  return (
    <section
      id="chat"
      className="py-16 sm:py-24 bg-[#F7ECE6]/70 border-y border-[#B76E79]/20 text-[#2D0912]"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs tracking-[0.22em] uppercase text-[#A20D32] font-semibold mb-2">
              01 December 2025 Onward
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#650018] mb-3">
              Our Late-Night Chat Keepsake
            </h2>
            <p className="text-base text-[#2D0912]/75 leading-relaxed">
              Every message we shared from December 1st onward—preserved word for word, from late-night laughter to our first promises.
            </p>
          </div>

          {editMode && (
            <div className="shrink-0">
              <input
                ref={uploadInputRef}
                type="file"
                accept=".txt,text/plain"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleUploadChatTxt(file);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => uploadInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full bg-[#650018] text-[#FFF8F3] text-xs font-medium hover:bg-[#A20D32] cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-4 h-4" />
                <span>Update Chat (.txt)</span>
              </button>
            </div>
          )}
        </div>

        {/* Unboxed Clean Stats Row */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-[#650018] font-medium mb-6 pb-4 border-b border-[#B76E79]/25">
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <MessageCircleHeart className="w-4 h-4 text-[#A20D32]" />
            {allDecMessages.length} Messages (Dec 1 Onward)
          </span>
          <span aria-hidden="true" className="text-[#B76E79]">
            ·
          </span>
          <span className="tabular-nums">
            {uniqueDates.length} {uniqueDates.length === 1 ? 'Day' : 'Days'} Captured
          </span>
          <span aria-hidden="true" className="text-[#B76E79]">
            ·
          </span>
          <span>
            Showing {filteredMessages.length} matching messages
          </span>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
          <div className="flex flex-wrap items-center gap-2">
            {/* Date Segmented Tabs */}
            <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-[#B76E79]/30 rounded-xl">
              <button
                type="button"
                onClick={() => setSelectedDate('all')}
                className={`px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  selectedDate === 'all'
                    ? 'bg-[#650018] text-[#FFF8F3]'
                    : 'text-[#2D0912]/75 hover:text-[#650018]'
                }`}
              >
                All Dates
              </button>
              {uniqueDates.map((d) => (
                <button
                  key={d.dateStr}
                  type="button"
                  onClick={() => setSelectedDate(d.dateStr)}
                  className={`px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    selectedDate === d.dateStr
                      ? 'bg-[#650018] text-[#FFF8F3]'
                      : 'text-[#2D0912]/75 hover:text-[#650018]'
                  }`}
                >
                  {d.dateLabel}
                </button>
              ))}
            </div>

            {/* Sender Filter */}
            <div className="flex items-center gap-1 p-1 bg-white border border-[#B76E79]/30 rounded-xl">
              {(
                [
                  { id: 'all', label: 'Both' },
                  { id: 'adil', label: husbandName },
                  { id: 'sehrish', label: wifeName },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedSender(tab.id)}
                  className={`px-3 py-2 min-h-[38px] rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    selectedSender === tab.id
                      ? 'bg-[#A20D32] text-[#FFF8F3]'
                      : 'text-[#2D0912]/75 hover:text-[#650018]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Search Input */}
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-[#650018]/60 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search words in chat..."
              aria-label="Search messages in December chat"
              className="w-full pl-10 pr-9 py-2.5 min-h-[44px] rounded-xl bg-white border border-[#B76E79]/35 text-sm text-[#2D0912] placeholder:text-[#2D0912]/45 focus:outline-none focus:border-[#A20D32]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[32px] min-h-[32px] flex items-center justify-center text-[#650018] hover:text-[#A20D32] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Main Chat Transcript Frame */}
        <div className="rounded-3xl bg-[#FFF8F3] border border-[#B76E79]/35 shadow-sm overflow-hidden flex flex-col">
          {/* Chat Header Bar */}
          <div className="px-5 py-3.5 bg-[#650018] text-[#FFF8F3] flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="font-serif text-lg sm:text-xl font-semibold truncate">
                {husbandName} &amp; {wifeName} — WhatsApp Archive
              </p>
              <p className="text-[11px] text-[#E8C99B]/85">
                01 December 2025 onward
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={scrollToTop}
                title="Jump to start of chat"
                aria-label="Jump to top of chat"
                className="min-w-[40px] min-h-[40px] rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer transition-colors"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={scrollToBottom}
                title="Jump to end of chat"
                aria-label="Jump to bottom of chat"
                className="min-w-[40px] min-h-[40px] rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer transition-colors"
              >
                <ArrowDown className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Scrollable Messages Area */}
          <div
            ref={scrollContainerRef}
            className="h-[520px] sm:h-[600px] overflow-y-auto px-4 sm:px-6 py-5 space-y-3 bg-[radial-gradient(circle_at_top_right,rgba(183,110,121,0.08),transparent_55%)]"
          >
            {loading ? (
              <div className="h-full flex items-center justify-center text-sm text-[#650018]/75">
                Loading December chat memories...
              </div>
            ) : loadError ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-6">
                <p className="text-sm text-[#A20D32] font-medium mb-2">{loadError}</p>
                <p className="text-xs text-[#2D0912]/70 max-w-md">
                  You can also upload your WhatsApp exported .txt file directly in Customize mode.
                </p>
              </div>
            ) : filteredMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-6">
                <MessageCircleHeart className="w-8 h-8 text-[#B76E79] mb-2" />
                <p className="font-serif text-xl text-[#650018] mb-1">
                  No matching messages found
                </p>
                <p className="text-xs text-[#2D0912]/65">
                  Try clearing your search filter or selecting All Dates.
                </p>
              </div>
            ) : (
              filteredMessages.map((msg, index) =>
                renderMessageBubble(msg, index > 0 ? filteredMessages[index - 1] : undefined)
              )
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
