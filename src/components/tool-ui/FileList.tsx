import React from 'react';
import { ArrowUp, ArrowDown, Trash2, FileText, Image as ImageIcon } from 'lucide-react';
import { formatBytes } from '@/lib/download';

export interface FileListItem {
  id: string;
  file: File;
  meta?: string;
  previewUrl?: string;
}

export interface FileListProps {
  items: FileListItem[];
  onMoveUp?: (index: number) => void;
  onMoveDown?: (index: number) => void;
  onRemove: (id: string) => void;
  onClearAll?: () => void;
}

export const FileList: React.FC<FileListProps> = ({
  items,
  onMoveUp,
  onMoveDown,
  onRemove,
  onClearAll,
}) => {
  if (items.length === 0) return null;

  const totalBytes = items.reduce((sum, item) => sum + item.file.size, 0);

  return (
    <div className="mt-5">
      <div className="mb-2.5 flex items-center justify-between text-xs font-medium text-slate-500">
        <span>
          {items.length} {items.length === 1 ? 'file' : 'files'} selected ({formatBytes(totalBytes)})
        </span>
        {onClearAll && items.length > 1 && (
          <button
            type="button"
            onClick={onClearAll}
            className="font-semibold text-rose-600 hover:text-rose-700"
          >
            Clear all
          </button>
        )}
      </div>

      <ul className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
        {items.map((item, idx) => {
          const isImage = item.file.type.startsWith('image/');
          return (
            <li
              key={item.id}
              className="flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-slate-50/70"
            >
              <div className="flex min-w-0 items-center gap-3">
                {item.previewUrl ? (
                  <img
                    src={item.previewUrl}
                    alt={item.file.name}
                    className="h-10 w-10 shrink-0 rounded-lg border border-slate-200 object-cover"
                  />
                ) : (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                    {isImage ? (
                      <ImageIcon className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <FileText className="h-5 w-5" aria-hidden="true" />
                    )}
                  </div>
                )}

                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900" title={item.file.name}>
                    {item.file.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatBytes(item.file.size)}
                    {item.meta ? ` · ${item.meta}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                {onMoveUp && (
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => onMoveUp(idx)}
                    aria-label={`Move ${item.file.name} up`}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                )}
                {onMoveDown && (
                  <button
                    type="button"
                    disabled={idx === items.length - 1}
                    onClick={() => onMoveDown(idx)}
                    aria-label={`Move ${item.file.name} down`}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  aria-label={`Remove ${item.file.name}`}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
