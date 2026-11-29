import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  husbandName: string;
  wifeName: string;
  editMode: boolean;
  onToggleEditMode: () => void;
  onOpenStudio: () => void;
}

const NAV_LINKS = [
  { href: '#story', label: 'Story' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#letter', label: 'Letter' },
  { href: '#chat', label: 'Our Chat' },
  { href: '#moments', label: 'Moments' },
];

export const Header: React.FC<HeaderProps> = ({
  husbandName,
  wifeName,
  editMode,
  onToggleEditMode,
  onOpenStudio,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-[#FFF8F3]/92 backdrop-blur-md border-b border-[#B76E79]/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#hero"
          className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-[#650018] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#A20D32] rounded"
        >
          {husbandName} &amp; {wifeName}
        </a>

        {/* Zone 2: 5 Single-line Nav Links */}
        <nav
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#2D0912]/80"
          aria-label="Primary sections"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-[#A20D32] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#A20D32]/50 focus-visible:outline-2 focus-visible:outline-[#A20D32]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Drawer Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={editMode ? onOpenStudio : onToggleEditMode}
            className={`px-4 py-2 min-h-[40px] rounded-full text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A20D32] ${
              editMode
                ? 'bg-[#A20D32] text-[#FFF8F3] hover:bg-[#650018]'
                : 'bg-[#650018] text-[#FFF8F3] hover:bg-[#A20D32]'
            }`}
          >
            {editMode ? 'Customize Studio' : 'Customize Gift'}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#650018] hover:bg-[#650018]/8 transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          className="md:hidden border-t border-[#B76E79]/20 bg-[#FFF8F3] px-4 py-3 flex flex-col gap-1"
          aria-label="Mobile navigation"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2.5 min-h-[44px] flex items-center text-sm font-medium text-[#2D0912] hover:text-[#A20D32] hover:bg-[#650018]/5 rounded-lg transition-colors"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#reasons"
            onClick={() => setMobileMenuOpen(false)}
            className="px-3 py-2.5 min-h-[44px] flex items-center text-sm font-medium text-[#2D0912] hover:text-[#A20D32] hover:bg-[#650018]/5 rounded-lg transition-colors"
          >
            20 Reasons
          </a>
          <a
            href="#celebrate"
            onClick={() => setMobileMenuOpen(false)}
            className="px-3 py-2.5 min-h-[44px] flex items-center text-sm font-medium text-[#2D0912] hover:text-[#A20D32] hover:bg-[#650018]/5 rounded-lg transition-colors"
          >
            Celebration &amp; Gift
          </a>
        </nav>
      )}
    </header>
  );
};
