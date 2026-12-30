import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useRef, useState } from 'react'
import { db } from '../db/db'
import { SECCIONES, type Categoria } from '../db/modelo'
import { Pagina } from '../ui/Pagina'

/** Ids por sección, de la más reciente a la más antigua, sin cargar imágenes. */
async function idsPorSeccion(): Promise<string[][]> {
  const indice = db.garments.orderBy('[categoria+creadoEn]').reverse()
  const [claves, ids] = await db.transaction('r', db.garments, () =>
    Promise.all([indice.clone().keys(), indice.clone().primaryKeys()]),
  )
  const filas = (claves as unknown as [Categoria, number][]).map(([categoria, creadoEn], i) => ({
    categoria, creadoEn, id: ids[i]!,
  }))
  return SECCIONES.map((s) =>
    filas
      .filter((f) => s.categorias.includes(f.categoria))
      .sort((a, b) => b.creadoEn - a.creadoEn)
      .map((f) => f.id),
  )
}

/** Miniatura que se lee de la base solo cuando está por aparecer en pantalla. */
function Miniatura({ id, nombre }: { id: string; nombre: string }) {
  const marco = useRef<HTMLLIElement>(null)
  const [cerca, setCerca] = useState(false)
  const [url, setUrl] = useState<string>()

  useEffect(() => {
    const observador = new IntersectionObserver(([e]) => setCerca(e!.isIntersecting), {
      root: marco.current!.closest('main'), // el margen solo cuenta sobre el contenedor que se desplaza
      rootMargin: '600px',
    })
    observador.observe(marco.current!)
    return () => observador.disconnect()
  }, [])

  useEffect(() => {
    if (!cerca) return
    let vigente = true
    let creada: string | undefined
    void db.garments.get(id).then((prenda) => {
      if (!vigente || !prenda) return
      creada = URL.createObjectURL(prenda.thumbnail)
      setUrl(creada)
    })
    return () => {
      vigente = false
      setUrl(undefined)
      if (creada) URL.revokeObjectURL(creada)
    }
  }, [cerca, id])

  return (
    <li ref={marco} className="aspect-[3/4]">
      {url && <img src={url} alt={nombre} decoding="async" className="size-full object-contain object-top" />}
    </li>
  )
}

export function Closet() {
  const secciones = useLiveQuery(idsPorSeccion, [])
  const total = secciones?.reduce((n, ids) => n + ids.length, 0)
  return (
    <Pagina titulo="Mi Clóset">
      {secciones && (
        <>
          <p className="mb-5 text-tenue">
            {total === 0 ? 'Todavía no hay prendas guardadas.' : total === 1 ? '1 prenda' : `${total} prendas`}
          </p>
          {SECCIONES.map(({ nombre }, i) => {
            const ids = secciones[i]!
            return (
              <section key={nombre} className="mb-5">
                <div className="flex items-baseline justify-between pb-1.5">
                  <h2 className="text-lg">{nombre}</h2>
                  <span className="text-tenue tabular-nums">{ids.length}</span>
                </div>
                <div className="barra-closet" />
                {ids.length > 0 && (
                  <ul className="grid grid-cols-3 gap-3 pt-3 sm:grid-cols-5">
                    {ids.map((id) => <Miniatura key={id} id={id} nombre={nombre} />)}
                  </ul>
                )}
              </section>
            )
          })}
        </>
      )}
    </Pagina>
  )
}
