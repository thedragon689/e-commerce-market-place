import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';

interface CommissionSummary {
  earnings: {
    total: number;
    pending: number;
    paid: number;
  };
  recentCommissions: any[];
  upcomingPayouts: any[];
}

export const CommissionDashboard: React.FC = () => {
  const [summary, setSummary] = useState<CommissionSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // TODO: Implementare chiamata API reale
    // const fetchEarnings = async () => {
    //   const response = await fetch('/api/commissions/earnings/SELLER_ID?period=all_time', {
    //     headers: { 'Authorization': `Bearer ${token}` }
    //   });
    //   const data = await response.json();
    //   setSummary(data.data.earnings);
    // };
    
    // Mock data
    setSummary({
      earnings: {
        total: 1250.50,
        pending: 245.00,
        paid: 1005.50
      },
      recentCommissions: [
        { id: '1', orderId: 'ORD-123', amount: 45.00, status: 'paid', date: '2024-01-15' },
        { id: '2', orderId: 'ORD-124', amount: 67.50, status: 'paid', date: '2024-01-14' },
        { id: '3', orderId: 'ORD-125', amount: 32.00, status: 'pending', date: '2024-01-16' }
      ],
      upcomingPayouts: [
        { id: '1', amount: 245.00, scheduledDate: '2024-01-20' }
      ]
    });
    setLoading(false);
  }, []);

  if (loading) {
    return <div>Caricamento...</div>;
  }

  if (!summary) {
    return <div>Nessun dato disponibile</div>;
  }

  return (
    <div className="space-y-6">
      {/* Statistiche Guadagni */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-600">
              Guadagni Totali
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">
              €{summary.earnings.total.toFixed(2)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-600">
              In Attesa
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-600">
              €{summary.earnings.pending.toFixed(2)}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Payout: 20 Gennaio 2024
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-600">
              Pagato
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">
              €{summary.earnings.paid.toFixed(2)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Commissioni Recenti */}
      <Card>
        <CardHeader>
          <CardTitle>Commissioni Recenti</CardTitle>
          <CardDescription>
            Ultime commissioni processate
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {summary.recentCommissions.map((commission) => (
              <div
                key={commission.id}
                className="flex items-center justify-between p-4 border rounded-lg"
              >
                <div>
                  <p className="font-medium">{commission.orderId}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(commission.date).toLocaleDateString('it-IT')}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold">€{commission.amount.toFixed(2)}</p>
                  <Badge variant={commission.status === 'paid' ? 'default' : 'secondary'}>
                    {commission.status === 'paid' ? 'Pagato' : 'In attesa'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Prossimi Payouts */}
      {summary.upcomingPayouts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Prossimi Payout</CardTitle>
            <CardDescription>
              Pagamenti pianificati
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {summary.upcomingPayouts.map((payout) => (
                <div
                  key={payout.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div>
                    <p className="font-medium">Payout settimanale</p>
                    <p className="text-sm text-gray-500">
                      {new Date(payout.scheduledDate).toLocaleDateString('it-IT')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">
                      €{payout.amount.toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

