import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { guardarAjustes } from '../db/db'
import type { PerfilEstilo, Settings } from '../db/modelo'
import { crearRespaldo, ErrorRespaldo, importarRespaldo, nombreRespaldo } from '../db/respaldo'
import { guardarArchivo } from '../lib/archivos'
import { Boton, Interruptor, Segmentos } from '../ui/controles'
import { Pagina } from '../ui/Pagina'

const Grupo = ({ titulo, children }: { titulo: string; children: ReactNode }) => (
  <section className="mb-10">
    <h2 className="mb-4 text-xl">{titulo}</h2>
    <div className="flex flex-col gap-5">{children}</div>
  </section>
)

type Aviso = { texto: string; error?: boolean }

function Respaldo({ onCambio }: { onCambio: () => void }) {
  const [ocupado, setOcupado] = useState<'exportar' | 'importar' | null>(null)
  const [pendiente, setPendiente] = useState<File | null>(null)
  const [aviso, setAviso] = useState<Aviso | null>(null)
  const selector = useRef<HTMLInputElement>(null)

  async function guardar(archivo: File) {
    const resultado = await guardarArchivo(archivo)
    // iOS exige un toque reciente para compartir: si el zip tardó, se pide otro.
    setPendiente(resultado === 'guardado' ? null : archivo)
    setAviso({
      texto: resultado === 'guardado'
        ? 'Respaldo exportado. Guárdalo en iCloud Drive o en tu computadora.'
        : 'El respaldo está listo, pero todavía no se guarda. Toca "Guardar respaldo".',
    })
  }

  async function exportar() {
    setOcupado('exportar')
    setAviso(null)
    try {
      const zip = await crearRespaldo()
      await guardar(new File([zip], nombreRespaldo(), { type: 'application/zip' }))
    } catch {
      setAviso({ texto: 'No se pudo exportar el respaldo. Libera espacio en el dispositivo e inténtalo otra vez.', error: true })
    }
    setOcupado(null)
  }

  async function importar(archivo: File) {
    setOcupado('importar')
    setAviso(null)
    try {
      const { nuevas, actualizadas } = await importarRespaldo(archivo)
      setAviso({ texto: `Respaldo importado: ${nuevas} prendas agregadas y ${actualizadas} actualizadas.` })
    } catch (e) {
      setAviso({
        texto: e instanceof ErrorRespaldo ? e.message : 'No se pudo importar. Revisa que haya espacio libre. No se cambió nada.',
        error: true,
      })
    }
    setOcupado(null)
    onCambio()
  }

  return (
    <Grupo titulo="Respaldo">
      <p className="text-tenue">
        Tu clóset vive solo en este dispositivo. Exporta un respaldo cada vez que agregues varias prendas.
      </p>
      <div className="flex flex-wrap gap-3">
        {pendiente ? (
          <Boton principal onClick={() => void guardar(pendiente)}>Guardar respaldo</Boton>
        ) : (
          <Boton principal disabled={!!ocupado} onClick={() => void exportar()}>
            {ocupado === 'exportar' ? 'Exportando…' : 'Exportar respaldo'}
          </Boton>
        )}
        <Boton disabled={!!ocupado} onClick={() => selector.current?.click()}>
          {ocupado === 'importar' ? 'Importando…' : 'Importar respaldo'}
        </Boton>
        <input
          ref={selector}
          type="file"
          accept=".zip,application/zip"
          hidden
          aria-label="Archivo de respaldo"
          onChange={(e) => {
            const archivo = e.target.files?.[0]
            e.target.value = ''
            if (archivo) void importar(archivo)
          }}
        />
      </div>
      <p role="status" className={aviso?.error ? 'text-alerta' : ''}>{aviso?.texto}</p>
    </Grupo>
  )
}

function tamano(bytes: number) {
  const unidades = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = bytes < 1 ? 0 : Math.min(4, Math.floor(Math.log10(bytes) / 3))
  return `${new Intl.NumberFormat('es-MX', { maximumFractionDigits: 1 }).format(bytes / 1000 ** i)} ${unidades[i]}`
}

interface Espacio { usado: number; cuota: number; protegido: boolean }

function useEspacio() {
  const [espacio, setEspacio] = useState<Espacio | null>()
  const medir = useCallback(async () => {
    try {
      const { usage = 0, quota = 0 } = await navigator.storage.estimate()
      setEspacio({ usado: usage, cuota: quota, protegido: await navigator.storage.persisted() })
    } catch {
      setEspacio(null)
    }
  }, [])
  useEffect(() => void medir(), [medir])
  return { espacio, medir }
}

const Dato = ({ nombre, valor }: { nombre: string; valor: string }) => (
  <div className="flex justify-between gap-4">
    <dt>{nombre}</dt>
    <dd className="text-tenue tabular-nums">{valor}</dd>
  </div>
)

export function Ajustes({ ajustes }: { ajustes: Settings }) {
  const { espacio, medir } = useEspacio()
  const perfil = ajustes.perfilEstilo
  const cambiarPerfil = (cambio: Partial<PerfilEstilo>) =>
    void guardarAjustes({ perfilEstilo: { ...perfil, ...cambio } })

  return (
    <Pagina titulo="Ajustes">
      <Grupo titulo="Escena">
        <Segmentos
          titulo="Iluminación"
          valor={ajustes.escena}
          opciones={[{ valor: 'dia', nombre: 'Día' }, { valor: 'noche', nombre: 'Noche' }]}
          onCambio={(escena) => void guardarAjustes({ escena })}
        />
      </Grupo>

      <Respaldo onCambio={() => void medir()} />

      <Grupo titulo="Espacio">
        {espacio === null && <p>Este navegador no informa cuánto espacio usa la app.</p>}
        {espacio && (
          <>
            <dl className="flex flex-col gap-2">
              <Dato nombre="Usado" valor={tamano(espacio.usado)} />
              <Dato nombre="Disponible" valor={tamano(Math.max(0, espacio.cuota - espacio.usado))} />
            </dl>
            <p className="text-tenue">
              {espacio.protegido
                ? 'El sistema marcó tus datos como permanentes. Aun así, conserva un respaldo.'
                : 'El sistema podría borrar tus datos si le falta espacio. Conserva un respaldo reciente.'}
            </p>
          </>
        )}
      </Grupo>

      <Grupo titulo="Perfil de estilo">
        <Segmentos
          titulo="Total black"
          valor={perfil.totalBlack}
          opciones={[
            { valor: 'dominante', nombre: 'Dominante' },
            { valor: 'frecuente', nombre: 'Frecuente' },
            { valor: 'ocasional', nombre: 'Ocasional' },
          ]}
          onCambio={(totalBlack) => cambiarPerfil({ totalBlack })}
        />
        <Segmentos
          titulo="Logos"
          valor={perfil.logos}
          opciones={[
            { valor: 'ninguno', nombre: 'Ninguno' },
            { valor: 'chicos', nombre: 'Solo chicos' },
            { valor: 'todos', nombre: 'Todos' },
          ]}
          onCambio={(logos) => cambiarPerfil({ logos })}
        />
        <Segmentos
          titulo="Estampados llamativos"
          valor={perfil.estampados}
          opciones={[{ valor: 'evitar', nombre: 'Evitar' }, { valor: 'permitir', nombre: 'Permitir' }]}
          onCambio={(estampados) => cambiarPerfil({ estampados })}
        />
        <div>
          <Interruptor titulo="Preferir lentes dorados" activo={perfil.lentesDorados} onCambio={(lentesDorados) => cambiarPerfil({ lentesDorados })} />
          <Interruptor titulo="Preferir esclava de oro" activo={perfil.esclavaOro} onCambio={(esclavaOro) => cambiarPerfil({ esclavaOro })} />
        </div>
      </Grupo>
    </Pagina>
  )
}
