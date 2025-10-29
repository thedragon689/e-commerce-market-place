import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';

interface ReturnRequest {
  id: string;
  orderId: string;
  productName: string;
  reason: string;
  quantity: number;
  refundAmount: number;
  status: 'pending' | 'approved' | 'rejected' | 'processing' | 'completed';
  createdAt: string;
  reasonDetails?: string;
}

export const ReturnsDashboard: React.FC = () => {
  const [returns, setReturns] = useState<ReturnRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // TODO: Implementare chiamata API reale
    // const fetchReturns = async () => {
    //   const response = await fetch('/api/returns/seller', {
    //     headers: { 'Authorization': `Bearer ${token}` }
    //   });
    //   const data = await response.json();
    //   setReturns(data.data.returns);
    // };
    
    // Mock data
    setReturns([
      {
        id: '1',
        orderId: 'ORD-123',
        productName: 'Vaso Raku "Nebbia"',
        reason: 'changed_mind',
        quantity: 1,
        refundAmount: 45.00,
        status: 'pending',
        createdAt: '2024-01-15T10:30:00Z',
        reasonDetails: 'Il colore non è come in foto'
      },
      {
        id: '2',
        orderId: 'ORD-120',
        productName: 'Bracciale in lino e rame',
        reason: 'defective',
        quantity: 1,
        refundAmount: 28.00,
        status: 'approved',
        createdAt: '2024-01-12T14:20:00Z',
        reasonDetails: 'La fibbia è rotta'
      }
    ]);
    setLoading(false);
  }, []);

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = {
      pending: 'secondary',
      approved: 'default',
      rejected: 'destructive',
      processing: 'default',
      completed: 'default'
    };

    const labels: Record<string, string> = {
      pending: 'In attesa',
      approved: 'Approvato',
      rejected: 'Rifiutato',
      processing: 'In elaborazione',
      completed: 'Completato'
    };

    return <Badge variant={variants[status] || 'secondary'}>{labels[status] || status}</Badge>;
  };

  const getReasonLabel = (reason: string) => {
    const labels: Record<string, string> = {
      defective: 'Prodotto difettoso',
      not_as_described: 'Non come da descrizione',
      wrong_item: 'Articolo errato',
      changed_mind: 'Cambio idea',
      other: 'Altro'
    };
    return labels[reason] || reason;
  };

  const approveReturn = async (returnId: string) => {
    // TODO: Implementare API call
    console.log('Approving return:', returnId);
  };

  const rejectReturn = async (returnId: string) => {
    // TODO: Implementare API call
    console.log('Rejecting return:', returnId);
  };

  if (loading) {
    return <div>Caricamento...</div>;
  }

  const stats = {
    total: returns.length,
    pending: returns.filter(r => r.status === 'pending').length,
    approved: returns.filter(r => r.status === 'approved').length,
    rejected: returns.filter(r => r.status === 'rejected').length
  };

  return (
    <div className="space-y-6">
      {/* Statistiche */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-600">
              Totale Resi
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-600">
              In Attesa
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-600">{stats.pending}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-600">
              Approvati
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{stats.approved}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-600">
              Rifiutati
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600">{stats.rejected}</div>
          </CardContent>
        </Card>
      </div>

      {/* Lista Resi */}
      <Card>
        <CardHeader>
          <CardTitle>Richieste di Reso</CardTitle>
          <CardDescription>
            Gestisci le richieste di reso dai clienti
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {returns.map((returnRequest) => (
              <div
                key={returnRequest.id}
                className="p-4 border rounded-lg space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{returnRequest.productName}</p>
                    <p className="text-sm text-gray-500">
                      Ordine: {returnRequest.orderId} • Quantità: {returnRequest.quantity}
                    </p>
                  </div>
                  {getStatusBadge(returnRequest.status)}
                </div>

                <div className="text-sm text-gray-600">
                  <p>Motivo: {getReasonLabel(returnRequest.reason)}</p>
                  {returnRequest.reasonDetails && (
                    <p className="mt-1 italic">"{returnRequest.reasonDetails}"</p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2 border-t">
                  <div>
                    <p className="text-sm text-gray-500">Importo rimborso</p>
                    <p className="font-bold text-red-600">
                      €{returnRequest.refundAmount.toFixed(2)}
                    </p>
                  </div>

                  {returnRequest.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => approveReturn(returnRequest.id)}
                        className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                      >
                        Approva
                      </button>
                      <button
                        onClick={() => rejectReturn(returnRequest.id)}
                        className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                      >
                        Rifiuta
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

