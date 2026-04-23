import React from 'react';
import { Modal } from './Modal';
import { AlertTriangle } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  isDanger?: boolean;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  isDanger = false,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div className="flex items-start gap-4 mb-6 mt-2">
        {isDanger && (
          <div className="p-2 bg-red-100 dark:bg-red-900/30 text-red-600 rounded-full flex-shrink-0">
            <AlertTriangle size={24} />
          </div>
        )}
        <p className="text-gray-600 dark:text-gray-300">{message}</p>
      </div>
      <div className="flex justify-end gap-3">
        <button className="btn btn-outline" onClick={onClose}>
          Cancel
        </button>
        <button
          className={`btn ${isDanger ? 'btn-danger' : 'btn-primary'}`}
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          {confirmText}
        </button>
      </div>
    </Modal>
  );
};
