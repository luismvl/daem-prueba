export function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900">404</h1>
        <p className="mt-2 text-gray-600">Pagina no encontrada</p>
        <a href="/" className="mt-4 inline-block text-blue-600 hover:underline">
          Volver al inicio
        </a>
      </div>
    </div>
  );
}
