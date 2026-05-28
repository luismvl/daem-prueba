import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { EmpresaSelector } from '../components/EmpresaSelector';
import { ResumenChart } from '../components/ResumenChart';
import { fetchResumen } from '../services/api';
import type { Empresa, ResumenFinanciero } from '../types';
import { formatImporte } from '../lib/formatters';

export function DashboardPage() {
  const navigate = useNavigate();
  const [empresa, setEmpresa] = useState<Empresa | null>(null);
  const [resumen, setResumen] = useState<ResumenFinanciero | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSelect(e: Empresa) {
    setEmpresa(e);
    setResumen(null);
    setError(null);
    setLoading(true);

    try {
      const data = await fetchResumen(e.id, new Date().getFullYear(), new Date().getMonth() + 1);
      setResumen(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar resumen');
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem('token');
    navigate('/');
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <h1 className="text-lg font-semibold text-gray-900">Portal DAEM</h1>
          <button
            onClick={handleLogout}
            className="rounded-md px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900"
          >
            Cerrar sesion
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <h2 className="mb-4 text-base font-medium text-gray-800">
          Empresas
        </h2>

        <EmpresaSelector onSelect={handleSelect} />

        {empresa && (
          <div className="mt-6">
            <h3 className="mb-3 text-base font-medium text-gray-800">
              Resumen — {empresa.nombre}
            </h3>

            {loading && (
              <div className="h-24 animate-pulse rounded-lg bg-gray-200" />
            )}

            {error && (
              <p className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </p>
            )}

            {resumen && (
              <>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="rounded-lg border bg-white p-4">
                    <p className="text-sm text-gray-500">Ingresos</p>
                    <p className="text-xl font-semibold text-green-700">
                      {formatImporte(resumen.total_ingresos)}
                    </p>
                  </div>
                  <div className="rounded-lg border bg-white p-4">
                    <p className="text-sm text-gray-500">Gastos</p>
                    <p className="text-xl font-semibold text-red-700">
                      {formatImporte(resumen.total_gastos)}
                    </p>
                  </div>
                  <div className="rounded-lg border bg-white p-4">
                    <p className="text-sm text-gray-500">Resultado</p>
                    <p className={`text-xl font-semibold ${resumen.resultado >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                      {formatImporte(resumen.resultado)}
                    </p>
                  </div>
                </div>

                <div className="mt-6">
                  <ResumenChart />
                </div>
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
