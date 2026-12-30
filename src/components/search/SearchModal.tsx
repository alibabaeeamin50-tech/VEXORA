import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, TrendingUp, X } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { fetchMarkets } from '../../services/marketApi';
import type { Market } from '../../types/market';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  const { data: marketsResponse } = useQuery({
    queryKey: ['markets'],
    queryFn: () => fetchMarkets('TMN'),
  });

  const markets = marketsResponse?.markets || [];

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      setQuery('');
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const filteredMarkets = markets.filter((market: Market) => {
    const searchTerm = query.toLowerCase().trim();
    if (!searchTerm) return false;
    
    return (
      market.symbol.toLowerCase().includes(searchTerm) ||
      market.baseAsset.toLowerCase().includes(searchTerm) ||
      market.quoteAsset.toLowerCase().includes(searchTerm)
    );
  }).slice(0, 8);

  const handleMarketClick = (symbol: string) => {
    navigate(`/trade?market=${symbol}`);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'Enter' && filteredMarkets && filteredMarkets.length > 0) {
      handleMarketClick(filteredMarkets[0].symbol);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="search-backdrop"
        onClick={onClose}
        aria-hidden="true"
      />
      
      {/* Modal */}
      <div className="search-modal">
        <div className="search-modal-header">
          <div className="search-input-wrapper">
            <Search size={20} />
            <input
              ref={inputRef}
              type="text"
              className="search-input"
              placeholder="جستجوی بازار، رمزارز..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            {query && (
              <button
                className="search-clear-button"
                onClick={() => setQuery('')}
                aria-label="پاک کردن"
              >
                <X size={16} />
              </button>
            )}
          </div>
          
          <button
            className="search-close-button"
            onClick={onClose}
            aria-label="بستن"
          >
            <X size={20} />
          </button>
        </div>

        <div className="search-results">
          {!query ? (
            <div className="search-empty">
              <Search size={48} strokeWidth={1} />
              <p>نام یا نماد بازار را جستجو کنید</p>
              <div className="search-hint">
                مثال: BTC، ETH، DOGE
              </div>
            </div>
          ) : filteredMarkets && filteredMarkets.length > 0 ? (
            <div className="search-results-list">
              {filteredMarkets.map((market: Market) => (
                <button
                  key={market.symbol}
                  className="search-result-item"
                  onClick={() => handleMarketClick(market.symbol)}
                >
                  <div className="search-result-icon">
                    <TrendingUp size={20} />
                  </div>
                  
                  <div className="search-result-content">
                    <div className="search-result-symbol">{market.symbol}</div>
                    <div className="search-result-name">
                      {market.baseAsset} / {market.quoteAsset}
                    </div>
                  </div>

                  <div className="search-result-price">
                    <div className={`search-result-change ${market.change24h >= 0 ? 'positive' : 'negative'}`}>
                      {market.change24h >= 0 ? '+' : ''}
                      {market.change24h.toFixed(2)}%
                    </div>
                    <div className="search-result-value">
                      {parseFloat(market.lastPrice).toLocaleString()} TMN
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="search-no-results">
              <p>نتیجه‌ای یافت نشد</p>
              <div className="search-hint">
                لطفاً کلمات دیگری را امتحان کنید
              </div>
            </div>
          )}
        </div>

        <div className="search-modal-footer">
          <div className="search-shortcuts">
            <kbd>ESC</kbd>
            <span>برای بستن</span>
            <kbd>↵</kbd>
            <span>برای انتخاب</span>
          </div>
        </div>
      </div>
    </>
  );
}
