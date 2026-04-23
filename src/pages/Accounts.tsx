import React, { useState, useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { getStatus } from '../utils/date';
import type { AccountStatus } from '../types';
import { Plus, Search, Filter, Trash2, Edit2, PlayCircle } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { CountdownTimer } from '../components/CountdownTimer';
import { Modal } from '../components/Modal';
import { ConfirmModal } from '../components/ConfirmModal';

export const Accounts: React.FC = () => {
  const { accounts, addAccount, editAccount, deleteAccount, consumeAccount, bulkAddAccounts } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<AccountStatus | 'All'>('All');
  
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [emailInput, setEmailInput] = useState('');
  const [labelInput, setLabelInput] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [bulkInput, setBulkInput] = useState('');

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredAccounts = useMemo(() => {
    return accounts.filter(acc => {
      const matchesSearch = acc.email.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            acc.label.toLowerCase().includes(searchTerm.toLowerCase());
      if (!matchesSearch) return false;
      
      if (statusFilter !== 'All') {
        const status = getStatus(acc.nextRefreshAt);
        if (status !== statusFilter) return false;
      }
      return true;
    }).sort((a, b) => {
      // Sort by available first, then by next refresh
      const statusA = getStatus(a.nextRefreshAt);
      const statusB = getStatus(b.nextRefreshAt);
      if (statusA === 'Available' && statusB !== 'Available') return -1;
      if (statusA !== 'Available' && statusB === 'Available') return 1;
      return (a.nextRefreshAt || 0) - (b.nextRefreshAt || 0);
    });
  }, [accounts, searchTerm, statusFilter]);

  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput) return;

    if (editingId) {
      editAccount(editingId, { email: emailInput, label: labelInput, notes: notesInput });
    } else {
      addAccount({ email: emailInput, label: labelInput, notes: notesInput });
    }
    
    setIsAddModalOpen(false);
    resetForm();
  };

  const handleBulkAdd = () => {
    const emails = bulkInput.split(/[\n,]+/).map(e => e.trim()).filter(e => e);
    if (emails.length > 0) {
      bulkAddAccounts(emails);
    }
    setIsBulkModalOpen(false);
    setBulkInput('');
  };

  const openEdit = (id: string) => {
    const acc = accounts.find(a => a.id === id);
    if (acc) {
      setEmailInput(acc.email);
      setLabelInput(acc.label);
      setNotesInput(acc.notes);
      setEditingId(id);
      setIsAddModalOpen(true);
    }
  };

  const resetForm = () => {
    setEmailInput('');
    setLabelInput('');
    setNotesInput('');
    setEditingId(null);
  };

  return (
    <div>
      <div className="page-header flex justify-between items-start">
        <div>
          <h1 className="page-title">Accounts</h1>
          <p className="page-description">Manage your Antigravity Gmail accounts.</p>
        </div>
        <div className="flex gap-3">
          <button className="btn btn-outline" onClick={() => setIsBulkModalOpen(true)}>
            Bulk Add
          </button>
          <button className="btn btn-primary" onClick={() => { resetForm(); setIsAddModalOpen(true); }}>
            <Plus size={18} /> Add Account
          </button>
        </div>
      </div>

      <div className="card mb-6">
        <div className="flex flex-col md:flex-row gap-4 justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted" size={18} />
            <input 
              type="text" 
              placeholder="Search by email or label..." 
              className="w-full pl-10"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter size={18} className="text-muted" />
            <select 
              value={statusFilter} 
              onChange={e => setStatusFilter(e.target.value as AccountStatus | 'All')}
              className="min-w-[150px]"
            >
              <option value="All">All Statuses</option>
              <option value="Available">Available</option>
              <option value="Refreshing Soon">Refreshing Soon</option>
              <option value="Consumed">Consumed</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid-cards">
        {filteredAccounts.map(acc => {
          const status = getStatus(acc.nextRefreshAt);
          const isAvailable = status === 'Available';
          
          return (
            <div key={acc.id} className="card flex flex-col h-full">
              <div className="flex justify-between items-start mb-3">
                <StatusBadge status={status} />
                <div className="flex gap-1">
                  <button onClick={() => openEdit(acc.id)} className="p-1 text-muted hover:text-primary transition-colors">
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => setConfirmDeleteId(acc.id)} className="p-1 text-muted hover:text-danger transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              
              <div className="mb-4">
                <h3 className="font-semibold text-lg truncate" title={acc.email}>{acc.email}</h3>
                {acc.label && <span className="text-sm text-muted">{acc.label}</span>}
              </div>

              <div className="mt-auto pt-4 border-t" style={{ borderColor: 'var(--border-color)' }}>
                <div className="flex justify-between items-center mb-3">
                  <span className="text-sm text-muted">Refresh in:</span>
                  <CountdownTimer nextRefreshAt={acc.nextRefreshAt} />
                </div>
                
                <button 
                  className={`w-full btn ${isAvailable ? 'btn-primary' : 'btn-outline opacity-50 cursor-not-allowed'}`}
                  onClick={() => isAvailable && consumeAccount(acc.id)}
                  disabled={!isAvailable}
                >
                  <PlayCircle size={18} />
                  {isAvailable ? 'Mark Consumed' : 'Currently Active'}
                </button>
              </div>
            </div>
          );
        })}
        {filteredAccounts.length === 0 && (
          <div className="col-span-full py-12 text-center text-muted">
            No accounts found matching your criteria.
          </div>
        )}
      </div>

      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title={editingId ? 'Edit Account' : 'Add Account'}>
        <form onSubmit={handleSaveAccount} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Email Address *</label>
            <input 
              type="email" 
              required 
              className="w-full" 
              value={emailInput} 
              onChange={e => setEmailInput(e.target.value)} 
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Label (Optional)</label>
            <input 
              type="text" 
              className="w-full" 
              value={labelInput} 
              onChange={e => setLabelInput(e.target.value)} 
              placeholder="e.g. Work, Personal 1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Notes (Optional)</label>
            <textarea 
              className="w-full" 
              rows={3} 
              value={notesInput} 
              onChange={e => setNotesInput(e.target.value)} 
            />
          </div>
          <div className="flex justify-end gap-3 mt-2">
            <button type="button" className="btn btn-outline" onClick={() => setIsAddModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={isBulkModalOpen} onClose={() => setIsBulkModalOpen(false)} title="Bulk Add Accounts">
        <div className="flex flex-col gap-4">
          <p className="text-sm text-muted">Paste multiple email addresses separated by commas or new lines.</p>
          <textarea 
            className="w-full" 
            rows={6} 
            value={bulkInput} 
            onChange={e => setBulkInput(e.target.value)} 
            placeholder="email1@gmail.com, email2@gmail.com&#10;email3@gmail.com"
          />
          <div className="flex justify-end gap-3 mt-2">
            <button type="button" className="btn btn-outline" onClick={() => setIsBulkModalOpen(false)}>Cancel</button>
            <button type="button" className="btn btn-primary" onClick={handleBulkAdd}>Add Accounts</button>
          </div>
        </div>
      </Modal>

      <ConfirmModal
        isOpen={!!confirmDeleteId}
        onClose={() => setConfirmDeleteId(null)}
        onConfirm={() => {
          if (confirmDeleteId) deleteAccount(confirmDeleteId);
        }}
        title="Delete Account"
        message="Are you sure you want to delete this account? This action cannot be undone."
        confirmText="Delete"
        isDanger={true}
      />
    </div>
  );
};
