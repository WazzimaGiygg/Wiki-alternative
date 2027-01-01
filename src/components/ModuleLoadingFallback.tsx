import React from 'react';

interface ModuleLoadingFallbackProps {
  label?: string;
}

export const ModuleLoadingFallback: React.FC<ModuleLoadingFallbackProps> = ({
  label = 'Carregando módulo...',
}) => (
  <div className="flex flex-col items-center justify-center p-10 min-h-[220px] text-slate-500 dark:text-slate-400 font-sans">
    <div className="w-7 h-7 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mb-2.5" />
    <span className="text-xs font-medium">{label}</span>
  </div>
);
