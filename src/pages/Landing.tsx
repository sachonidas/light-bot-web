import { Link } from 'react-router-dom';
import { Zap, Bell, BarChart2, ArrowRight } from 'lucide-react';

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <div className="flex items-center gap-2 font-bold text-xl text-yellow-500">
          <Zap className="w-6 h-6" />
          LuzBot
        </div>
        <div className="flex gap-3">
          <Link to="/login" className="px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors">
            Iniciar sesión
          </Link>
          <Link to="/register" className="px-4 py-2 bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-semibold rounded-lg transition-colors">
            Registrarse
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 pt-20 pb-24 text-center">
        <div className="inline-flex items-center gap-2 bg-yellow-50 text-yellow-700 text-sm font-medium px-3 py-1 rounded-full mb-6">
          <Zap className="w-4 h-4" />
          Precios actualizados cada día
        </div>
        <h1 className="text-5xl font-bold text-gray-900 leading-tight mb-6">
          Deja de pagar de más<br />
          <span className="text-yellow-500">por la luz</span>
        </h1>
        <p className="text-xl text-gray-500 mb-10 max-w-2xl mx-auto">
          Comparamos las tarifas de todos los proveedores cada día y te avisamos cuando hay una opción más barata para tu consumo.
        </p>
        <div className="flex gap-4 justify-center">
          <Link to="/register" className="flex items-center gap-2 px-6 py-3 bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-semibold rounded-xl text-lg transition-colors">
            Empezar gratis
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link to="/login" className="flex items-center gap-2 px-6 py-3 border border-gray-200 hover:border-gray-300 text-gray-700 font-medium rounded-xl text-lg transition-colors">
            Ya tengo cuenta
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="bg-gray-50 py-20 w-full">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            ¿Cómo funciona?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <Zap className="w-7 h-7 text-yellow-500" />,
                title: 'Introduce tu consumo',
                desc: 'Dinos cuántos kWh consumes al mes y tu proveedor actual. Con eso calculamos tu ahorro real.',
              },
              {
                icon: <BarChart2 className="w-7 h-7 text-yellow-500" />,
                title: 'Comparamos cada día',
                desc: 'Analizamos las tarifas PVPC de todos los proveedores y calculamos cuál es la más barata para ti.',
              },
              {
                icon: <Bell className="w-7 h-7 text-yellow-500" />,
                title: 'Te avisamos',
                desc: 'Cuando hay una opción que te ahorre más de 5€/mes, te enviamos una alerta por email o Telegram.',
              },
            ].map((f) => (
              <div key={f.title} className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                <div className="w-12 h-12 bg-yellow-50 rounded-xl flex items-center justify-center mb-5">
                  {f.icon}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">{f.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="py-20 text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          Empieza a ahorrar hoy
        </h2>
        <p className="text-gray-500 mb-8">Gratis. Sin permanencia. Sin letra pequeña.</p>
        <Link to="/register" className="inline-flex items-center gap-2 px-8 py-4 bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold rounded-xl text-lg transition-colors">
          Crear cuenta gratis
          <ArrowRight className="w-5 h-5" />
        </Link>
      </section>

      <footer className="border-t border-gray-100 py-6 text-center text-sm text-gray-400">
        © 2026 LuzBot · Datos basados en tarifas PVPC oficiales
      </footer>
    </div>
  );
}
