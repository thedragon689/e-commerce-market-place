import React, { useState } from 'react';
import { useMessagingStore, ContactForm } from '../store/messaging';
import { useAuthStore } from '../store/auth';

interface ContactSellerProps {
  orderId?: string;
  productId?: string;
  onClose?: () => void;
  onSuccess?: () => void;
}

export const ContactSellerComponent: React.FC<ContactSellerProps> = ({
  orderId,
  productId,
  onClose,
  onSuccess
}) => {
  const { sendMessage } = useMessagingStore();
  const { user } = useAuthStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState<ContactForm>({
    orderId,
    productId,
    subject: '',
    message: '',
    type: 'general',
    priority: 'medium'
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      alert('Devi essere loggato per inviare un messaggio');
      return;
    }

    if (!form.subject.trim() || !form.message.trim()) {
      alert('Compila tutti i campi obbligatori');
      return;
    }

    setIsSubmitting(true);

    try {
      await sendMessage(form, {
        id: user.id,
        name: `${user.firstName} ${user.lastName}`,
        email: user.email
      });

      alert('Messaggio inviato con successo! Riceverai una risposta via email.');
      
      // Reset form
      setForm({
        orderId,
        productId,
        subject: '',
        message: '',
        type: 'general',
        priority: 'medium'
      });

      onSuccess?.();
      onClose?.();
    } catch (error) {
      console.error('Errore nell\'invio del messaggio:', error);
      alert('Errore nell\'invio del messaggio. Riprova.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFieldChange = (field: keyof ContactForm, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const getTypeLabel = (type: ContactForm['type']) => {
    switch (type) {
      case 'general': return 'Informazioni Generali';
      case 'order_inquiry': return 'Domanda sull\'Ordine';
      case 'product_question': return 'Domanda sul Prodotto';
      case 'complaint': return 'Reclamo';
      case 'return_request': return 'Richiesta Reso';
      default: return type;
    }
  };

  const getPriorityLabel = (priority: ContactForm['priority']) => {
    switch (priority) {
      case 'low': return 'Bassa';
      case 'medium': return 'Media';
      case 'high': return 'Alta';
      case 'urgent': return 'Urgente';
      default: return priority;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Contatta il Venditore</h3>
            <p className="text-sm text-gray-600">
              {orderId ? `Ordine #${orderId}` : 'Informazioni generali'}
            </p>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6">
        <div className="space-y-6">
          {/* Message Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tipo di Messaggio
            </label>
            <select
              value={form.type}
              onChange={(e) => handleFieldChange('type', e.target.value as ContactForm['type'])}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="general">Informazioni Generali</option>
              <option value="order_inquiry">Domanda sull'Ordine</option>
              <option value="product_question">Domanda sul Prodotto</option>
              <option value="complaint">Reclamo</option>
              <option value="return_request">Richiesta Reso</option>
            </select>
          </div>

          {/* Priority */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Priorità
            </label>
            <select
              value={form.priority}
              onChange={(e) => handleFieldChange('priority', e.target.value as ContactForm['priority'])}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="low">Bassa</option>
              <option value="medium">Media</option>
              <option value="high">Alta</option>
              <option value="urgent">Urgente</option>
            </select>
          </div>

          {/* Subject */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Oggetto *
            </label>
            <input
              type="text"
              value={form.subject}
              onChange={(e) => handleFieldChange('subject', e.target.value)}
              placeholder="Inserisci l'oggetto del messaggio"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          {/* Message */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Messaggio *
            </label>
            <textarea
              value={form.message}
              onChange={(e) => handleFieldChange('message', e.target.value)}
              placeholder="Descrivi la tua domanda o richiesta in dettaglio..."
              rows={6}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          {/* Quick Templates */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Modelli Rapidi
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setForm(prev => ({
                    ...prev,
                    subject: 'Domanda sull\'ordine',
                    message: 'Salve,\n\nVorrei informazioni riguardo al mio ordine.\n\nGrazie per l\'assistenza.'
                  }));
                }}
                className="p-3 text-left border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
              >
                <div className="font-medium text-sm">Domanda Ordine</div>
                <div className="text-xs text-gray-500">Template per domande sull'ordine</div>
              </button>
              
              <button
                type="button"
                onClick={() => {
                  setForm(prev => ({
                    ...prev,
                    subject: 'Richiesta reso',
                    message: 'Salve,\n\nVorrei richiedere il reso del prodotto.\n\nMotivo: [specificare motivo]\n\nGrazie.'
                  }));
                }}
                className="p-3 text-left border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
              >
                <div className="font-medium text-sm">Richiesta Reso</div>
                <div className="text-xs text-gray-500">Template per richieste di reso</div>
              </button>
            </div>
          </div>

          {/* Contact Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 mb-2">Informazioni di Contatto</h4>
            <div className="text-sm text-blue-800">
              <p><strong>Nome:</strong> {user?.firstName} {user?.lastName}</p>
              <p><strong>Email:</strong> {user?.email}</p>
              <p className="mt-2">
                Riceverai una risposta via email entro 24 ore durante i giorni lavorativi.
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {isSubmitting ? 'Invio in corso...' : 'Invia Messaggio'}
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-md hover:bg-gray-300 transition-colors"
            >
              Annulla
            </button>
          )}
        </div>
      </form>
    </div>
  );
};
