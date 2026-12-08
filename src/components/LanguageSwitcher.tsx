import React from 'react';
import { LANGUAGE_OPTIONS, LanguageCode } from '../game/i18n';
import { useI18n } from '../game/i18nContext';

interface LanguageSwitcherProps {
  compact?: boolean;
  className?: string;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  compact = false,
  className = '',
}) => {
  const { lang, setLang, t } = useI18n();

  return (
    <div
      role="group"
      aria-label={t('lang.ariaGroup')}
      data-testid="language-switcher"
      className={`inline-flex items-center archival-plate divide-x divide-[#323834] ${className}`}
    >
      {LANGUAGE_OPTIONS.map((opt) => {
        const active = lang === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            lang={opt.code}
            aria-pressed={active}
            aria-label={opt.nativeName}
            title={opt.nativeName}
            data-lang-option={opt.code}
            onClick={(e) => {
              e.currentTarget.blur();
              setLang(opt.code as LanguageCode);
            }}
            className={`relative ${
              compact
                ? 'min-h-[44px] sm:min-h-[34px] px-2.5 sm:px-2.5 text-[11px]'
                : 'min-h-[44px] px-2.5 sm:px-3 text-xs'
            } font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#d9b26f] focus-visible:outline-offset-[-2px] ${
              active
                ? 'bg-[#4f3c24] text-[#f9efd8] shadow-[inset_0_1px_0_rgba(252,226,170,0.28)]'
                : 'text-[#aba69a] hover:bg-[#1f2622] hover:text-[#e8e2d4]'
            }`}
          >
            {opt.nativeShort}
            {active && (
              <span
                aria-hidden="true"
                className="absolute inset-x-1.5 bottom-0 h-[2px] bg-[#dfb363]"
              />
            )}
          </button>
        );
      })}
    </div>
  );
};
