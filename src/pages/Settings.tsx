import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Zap, LogOut, ArrowLeft, Save, Check } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const PROVIDERS = ['Endesa', 'Iberdrola', 'Naturgy', 'EDP', 'Repsol', 'Holaluz', 'Otro'];

interface Profile {
  email: string;
  monthlyKwh: number;
  currentProvider: string;
  zipCode: string;
  notifEmail: boolean;
  notifTelegram: boolean;
  telegramId: string | null;
  telegramToken: string | null;
}

export default function Settings() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [form, setForm] = useState<Partial<Profile>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get<Profile>('/user/profile')
      .then(({ data }) => {
        setProfile(data);
        setForm({
          monthlyKwh: data.monthlyKwh,
          currentProvider: data.currentProvider,
          zipCode: data.zipCode,
          notifEmail: data.notifEmail,
          notifTelegram: data.notifTelegram,
        });
      })
      .catch(() => { logout(); navigate('/login'); })
      .finally(() => setLoading(false));
  }, []);

  function update(field: string, value: string | boolean | number) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  }

  async function handleSave() {
    setSaving(true);
    setError('');
    try {
      await api.put('/user/profile', form);
      const { data } = await api.get<Profile>('/user/profile');
      setProfile(data);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      setError('Error al guardar los cambios');
    } finally {
      setSaving(false);
    }
  }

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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl text-yellow-500">
            <Zap className="w-6 h-6" />
            LuzBot
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500">{user?.email}</span>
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

      <main className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        <div className="flex items-center gap-3">
          <Link to="/dashboard" className="text-gray-400 hover:text-gray-600 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Configuración</h1>
        </div>

        {/* Consumo */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-5">
          <h2 className="text-base font-semibold text-gray-900">Consumo eléctrico</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Consumo mensual estimado (kWh)
            </label>
            <input
              type="number"
              value={form.monthlyKwh ?? ''}
              onChange={(e) => update('monthlyKwh', Number(e.target.value))}
              min={0}
              max={10000}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
            <p className="text-xs text-gray-400 mt-1">Lo puedes ver en tu factura de la luz</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Proveedor actual
            </label>
            <select
              value={form.currentProvider ?? ''}
              onChange={(e) => update('currentProvider', e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 bg-white"
            >
              {PROVIDERS.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Código postal
            </label>
            <input
              type="text"
              value={form.zipCode ?? ''}
              onChange={(e) => update('zipCode', e.target.value)}
              maxLength={5}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
          </div>
        </div>

        {/* Notificaciones */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
          <h2 className="text-base font-semibold text-gray-900">Notificaciones</h2>
          <p className="text-sm text-gray-500">Te avisamos cuando hay una tarifa que te ahorre más de 5€/mes</p>

          {/* Email toggle */}
          <div className="flex items-center justify-between py-2 border-b border-gray-50">
            <div>
              <p className="text-sm font-medium text-gray-800">Email</p>
              <p className="text-xs text-gray-400">{profile?.email}</p>
            </div>
            <button
              onClick={() => update('notifEmail', !form.notifEmail)}
              className={`relative w-11 h-6 rounded-full transition-colors ${form.notifEmail ? 'bg-yellow-400' : 'bg-gray-200'}`}
            >
              <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.notifEmail ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>

          {/* Telegram toggle */}
          <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-2">
              <div>
                <p className="text-sm font-medium text-gray-800">Telegram</p>
                {form.notifTelegram && (
                profile?.telegramId ? (
                  <span className="inline-flex items-center gap-1 text-xs text-green-600 font-medium">
                    <Check className="w-3 h-3" /> Vinculado
                  </span>
                ) : (
                  <p className="text-xs text-gray-400">No vinculado</p>
                )
              )}
              </div>
            </div>
            <button
              onClick={() => update('notifTelegram', !form.notifTelegram)}
              className={`relative w-11 h-6 rounded-full transition-colors ${form.notifTelegram ? 'bg-yellow-400' : 'bg-gray-200'}`}
            >
              <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.notifTelegram ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>
        </div>

        {/* Telegram vinculación */}
        {form.notifTelegram && !profile?.telegramId && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-6 space-y-3">
            <h2 className="text-base font-semibold text-gray-900">Vincular Telegram</h2>
            <p className="text-sm text-gray-600">
              Envía este comando a <strong>@luz_app_bot</strong> en Telegram:
            </p>
            <div className="bg-white border border-yellow-200 rounded-lg px-4 py-3 font-mono text-sm text-gray-800 select-all">
              /vincular {profile?.telegramToken}
            </div>
            <p className="text-xs text-gray-400">Una vez vinculado recibirás alertas por Telegram</p>
          </div>
        )}

        {/* Guardar */}
        {error && <p className="text-red-500 text-sm">{error}</p>}

        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-6 py-3 bg-yellow-400 hover:bg-yellow-500 disabled:bg-gray-100 disabled:text-gray-400 text-gray-900 font-semibold rounded-xl transition-colors"
        >
          {saved ? (
            <><Check className="w-4 h-4" />Guardado</>
          ) : saving ? (
            'Guardando...'
          ) : (
            <><Save className="w-4 h-4" />Guardar cambios</>
          )}
        </button>
      </main>
    </div>
  );
}
