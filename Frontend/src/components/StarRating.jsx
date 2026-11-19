import React, { useState } from 'react';
import { Star } from 'lucide-react';

export default function StarRating({
  value = 0,
  onChange = null,
  interactive = false,
  size = 18,
  showLabel = false,
  count = null,
  compact = false
}) {
  const [hoverValue, setHoverValue] = useState(0);

  const displayValue = hoverValue > 0 ? hoverValue : (value || 0);

  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => {
          const isFilled = star <= displayValue;
          return (
            <button
              key={star}
              type="button"
              disabled={!interactive}
              onClick={() => interactive && onChange && onChange(star)}
              onMouseEnter={() => interactive && setHoverValue(star)}
              onMouseLeave={() => interactive && setHoverValue(0)}
              className={`p-0.5 rounded transition-transform ${
                interactive 
                  ? 'cursor-pointer hover:scale-125 focus:outline-none focus:ring-2 focus:ring-amber-400' 
                  : 'cursor-default'
              }`}
              title={interactive ? `Rate ${star} star${star > 1 ? 's' : ''}` : `${value || 'No'} rating`}
            >
              <Star
                size={size}
                className={`${
                  isFilled
                    ? 'text-amber-400 fill-amber-400 drop-shadow-xs'
                    : 'text-slate-300'
                } transition-colors`}
              />
            </button>
          );
        })}
      </div>

      {showLabel && (
        <span className="text-sm font-semibold text-slate-700 ml-1">
          {value ? Number(value).toFixed(1) : 'No ratings'}
        </span>
      )}

      {count !== null && (
        <span className="text-xs text-slate-500 font-normal">
          ({count} {count === 1 ? 'review' : 'reviews'})
        </span>
      )}
    </div>
  );
}
