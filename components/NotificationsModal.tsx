import React from 'react';
import { ModalPage } from './ModalPage';

export const NotificationsModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  return (
    <ModalPage onClose={onClose}>
      <div className="p-4 sm:p-6 md:p-8">
        <div className="pr-12">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
            Сповіщення
          </h2>
          <p className="mt-2 text-slate-600">Поки що тут порожньо.</p>
        </div>
      </div>
    </ModalPage>
  );
};