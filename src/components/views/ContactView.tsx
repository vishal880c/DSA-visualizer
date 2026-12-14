import React from 'react';
import { ContactSection } from '../common/ContactSection';

export const ContactView: React.FC = () => {
  return (
    <div className="h-full overflow-y-auto p-3.5 sm:p-5 lg:p-7 pb-20 sm:pb-7">
      <div className="max-w-4xl mx-auto space-y-6">
        <ContactSection standalone />

        <footer className="pt-2 pb-4 text-center text-xs font-medium text-slate-500 dark:text-slate-400">
          made by <span className="text-cyan-600 dark:text-cyan-400">@vishal</span>😁
        </footer>
      </div>
    </div>
  );
};
