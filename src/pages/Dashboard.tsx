import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Zap, TrendingDown, Bell, LogOut, Settings } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { BestOffer, Price } from '../types';

const PROVIDER_COLORS: Record<string, string> = {
  PVPC: '#f59e0b',
  Iberdrola: '#3b82f6',
  Naturgy: '#10b981',
  Repsol: '#ef4444',
  Holaluz: '#8b5cf6',
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [history, setHistory] = useState<Price[]>([]);
  const [bestOffer, setBestOffer] = useState<BestOffer | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [histRes, bestRes] = await Promise.all([
          api.get<Price[]>('/prices/history'),
          api.get<BestOffer | null>('/prices/best'),
        ]);
        setHistory(histRes.data);
        setBestOffer(bestRes.data);
      } catch {
        logout();
        navigate('/login');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const chartData = buildChartData(history);

  function handleLogout() {
    api.post('/auth/logout', { refreshToken: localStorage.getItem('refreshToken') });
    logout();
    navigate('/');
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const providers = [...new Set(history.map((p) => p.provider))];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl text-yellow-500">
            <Zap className="w-6 h-6" />
            LuzBot
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500">{user?.email}</span>
            <Link
              to="/settings"
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors"
            >
              <Settings className="w-4 h-4" />
              Ajustes
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Salir
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-6">
        {/* Cards */}
        <div className="grid md:grid-cols-2 gap-4">
          {/* Mejor oferta */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
              <TrendingDown className="w-4 h-4" />
              Mejor oferta hoy
            </div>
            {bestOffer ? (
              <>
                <div className="text-3xl font-bold text-gray-900">
                  {bestOffer.provider}
                </div>
                <div className="text-2xl font-semibold text-yellow-500 mt-1">
                  {bestOffer.costPerKwh.toFixed(4)} €/kWh
                </div>
                {bestOffer.estimatedMonthly > 0 && (
                  <p className="text-sm text-gray-400 mt-2">
                    ~{bestOffer.estimatedMonthly.toFixed(2)}€/mes estimado
                  </p>
                )}
              </>
            ) : (
              <p className="text-gray-400 text-sm">No hay datos disponibles</p>
            )}
          </div>

          {/* Alertas */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
              <Bell className="w-4 h-4" />
              Alertas configuradas
            </div>
            <div className="text-3xl font-bold text-gray-900">Activas</div>
            <p className="text-sm text-gray-400 mt-2">
              Te avisaremos si hay un ahorro mayor de 5€/mes
            </p>
          </div>
        </div>

        {/* Gráfica */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">
            Evolución de precios — últimos 90 días
          </h2>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12, fill: '#9ca3af' }}
                  tickFormatter={(v) => v.slice(5)}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: '#9ca3af' }}
                  tickFormatter={(v) => `${v}€`}
                  domain={['auto', 'auto']}
                />
                <Tooltip
                  formatter={(v: number) => [`${v.toFixed(4)} €/kWh`]}
                  labelFormatter={(l) => `Fecha: ${l}`}
                />
                <Legend />
                {providers.map((p) => (
                  <Line
                    key={p}
                    type="monotone"
                    dataKey={p}
                    stroke={PROVIDER_COLORS[p] ?? '#6b7280'}
                    dot={false}
                    strokeWidth={2}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-sm text-center py-12">
              Sin datos de historial disponibles
            </p>
          )}
        </div>
      </main>
    </div>
  );
}

function buildChartData(prices: Price[]) {
  const byDate: Record<string, Record<string, number>> = {};

  for (const p of prices) {
    const date = p.date.split('T')[0];
    if (!byDate[date]) byDate[date] = {};
    byDate[date][p.provider] = p.costPerKwh;
  }

  return Object.entries(byDate)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, providers]) => ({ date, ...providers }));
}
