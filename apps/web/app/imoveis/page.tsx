import { fetchProperties, formatPrice, PROPERTY_TYPE_LABEL, OPERATION_LABEL } from '@/lib/api';

export const dynamic = 'force-dynamic';

export default async function ImoveisPage({
  searchParams,
}: {
  searchParams: Record<string, string>;
}) {
  let properties: any[] = [];
  let error = '';

  try {
    properties = await fetchProperties(searchParams);
  } catch (e: any) {
    error = e.message;
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Imóveis</h1>
        <span className="text-sm text-gray-500">{properties.length} imóveis</span>
      </div>

      {/* Filtros */}
      <form className="mb-6 flex flex-wrap gap-3 bg-white p-4 rounded-lg border border-gray-200">
        <select name="operation" defaultValue={searchParams.operation || ''} className="border border-gray-300 rounded px-3 py-1.5 text-sm">
          <option value="">Operação</option>
          <option value="SALE">Venda</option>
          <option value="RENT">Aluguel</option>
        </select>
        <select name="type" defaultValue={searchParams.type || ''} className="border border-gray-300 rounded px-3 py-1.5 text-sm">
          <option value="">Tipo</option>
          <option value="APARTMENT">Apartamento</option>
          <option value="HOUSE">Casa</option>
          <option value="STUDIO">Studio</option>
          <option value="COMMERCIAL">Comercial</option>
          <option value="LAND">Terreno</option>
        </select>
        <input type="text" name="city" defaultValue={searchParams.city || ''} placeholder="Cidade" className="border border-gray-300 rounded px-3 py-1.5 text-sm w-36" />
        <input type="text" name="neighborhood" defaultValue={searchParams.neighborhood || ''} placeholder="Bairro" className="border border-gray-300 rounded px-3 py-1.5 text-sm w-36" />
        <button type="submit" className="bg-blue-600 text-white px-4 py-1.5 rounded text-sm hover:bg-blue-700">Filtrar</button>
        <a href="/imoveis" className="text-sm text-gray-500 hover:text-gray-700 py-1.5">Limpar</a>
      </form>

      {error && <div className="bg-red-50 text-red-700 p-4 rounded mb-4">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {properties.map((p) => (
          <div key={p.id} className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow">
            {p.photos?.[0] && (
              <img src={p.photos[0]} alt={p.title} className="w-full h-40 object-cover" />
            )}
            <div className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded font-mono">{p.code}</span>
                <span className={`text-xs px-2 py-0.5 rounded ${p.operation === 'SALE' ? 'bg-green-100 text-green-700' : 'bg-purple-100 text-purple-700'}`}>
                  {OPERATION_LABEL[p.operation]}
                </span>
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">{PROPERTY_TYPE_LABEL[p.type]}</span>
              </div>
              <h3 className="font-semibold text-sm mb-1 line-clamp-2">{p.title}</h3>
              <p className="text-xs text-gray-500 mb-2">{p.neighborhood}, {p.city}/{p.state}</p>
              <div className="flex items-center justify-between text-sm">
                <span className="font-bold text-blue-600">{formatPrice(Number(p.price), p.operation)}</span>
                <span className="text-gray-400 text-xs">{p.areaM2}m² • {p.bedrooms > 0 ? p.bedrooms + ' qts' : 'Comercial'}</span>
              </div>
              {p.amenities?.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {p.amenities.slice(0, 3).map((a: string) => (
                    <span key={a} className="text-xs bg-gray-50 text-gray-500 border border-gray-200 px-1.5 py-0.5 rounded">{a}</span>
                  ))}
                  {p.amenities.length > 3 && <span className="text-xs text-gray-400">+{p.amenities.length - 3}</span>}
                </div>
              )}
            </div>
          </div>
        ))}
        {properties.length === 0 && !error && (
          <div className="col-span-3 text-center py-12 text-gray-400">Nenhum imóvel encontrado.</div>
        )}
      </div>
    </div>
  );
}
