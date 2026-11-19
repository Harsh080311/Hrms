import React from 'react';
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';

export default function SortableHeader({
  field,
  currentSortBy,
  currentSortOrder,
  onSort,
  children,
  className = ''
}) {
  const isActive = currentSortBy === field;

  const handleClick = () => {
    if (isActive) {
      onSort(field, currentSortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      onSort(field, 'asc');
    }
  };

  return (
    <th
      onClick={handleClick}
      className={`px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider cursor-pointer select-none hover:bg-slate-100 hover:text-slate-900 transition-colors ${className}`}
    >
      <div className="flex items-center gap-1.5 group">
        <span>{children}</span>
        <span className="text-slate-400 group-hover:text-slate-700 transition-colors">
          {isActive ? (
            currentSortOrder === 'asc' ? (
              <ChevronUp size={15} className="text-indigo-600 stroke-[2.5]" />
            ) : (
              <ChevronDown size={15} className="text-indigo-600 stroke-[2.5]" />
            )
          ) : (
            <ChevronsUpDown size={15} className="opacity-40 group-hover:opacity-100" />
          )}
        </span>
      </div>
    </th>
  );
}
