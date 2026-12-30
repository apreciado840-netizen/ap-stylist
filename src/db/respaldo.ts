import { strToU8, strFromU8, unzip, zip, type AsyncZippable, type Unzipped } from 'fflate'
import { db, leerAjustes, type BaseAP } from './db'
import {
  CATEGORIAS, ESTACIONES, TAMANOS_LOGO, TONOS, VERSION_DATOS,
  type Garment, type Outfit, type Settings,
} from './modelo'

/*
 * Formato del respaldo (.zip):
 *   datos.json          datos de prendas, outfits y ajustes
 *   prendas/<n>.webp    imagen recortada
 *   miniaturas/<n>.webp miniatura
 * Cada imagen lleva su huella SHA-256 para detectar archivos dañados.
 */
const FORMATO = 'ap-stylist'
const ARCHIVO_DATOS = 'datos.json'

interface RefImagen {
  archivo: string
  tipo: string
  sha256: string
}
type PrendaEnRespaldo = Omit<Garment, 'imagenRecortada' | 'thumbnail'> & {
  imagenRecortada: RefImagen
  thumbnail: RefImagen
}
interface Datos {
  formato: string
  version: number
  exportadoEn: string
  prendas: PrendaEnRespaldo[]
  outfits: Outfit[]
  ajustes: Settings
}

export interface ResultadoImportacion {
  nuevas: number
  actualizadas: number
}

/** Error con un mensaje listo para mostrarse en pantalla. */
export class ErrorRespaldo extends Error {}

async function huella(bytes: Uint8Array<ArrayBuffer>): Promise<string> {
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
  return Array.from(hash, (b) => b.toString(16).padStart(2, '0')).join('')
}

const extension = (tipo: string) =>
  ({ 'image/webp': 'webp', 'image/png': 'png', 'image/jpeg': 'jpg' })[tipo] ?? 'bin'

export async function crearRespaldo(base: BaseAP = db): Promise<Blob> {
  const [prendas, outfits, ajustes] = await base.transaction(
    'r', base.garments, base.outfits, base.settings,
    () => Promise.all([base.garments.toArray(), base.outfits.toArray(), leerAjustes(base)]),
  )

  const archivos: AsyncZippable = {}
  const agregar = async (carpeta: string, n: number, blob: Blob): Promise<RefImagen> => {
    const bytes = new Uint8Array(await blob.arrayBuffer())
    const archivo = `${carpeta}/${n}.${extension(blob.type)}`
    // Las imágenes ya vienen comprimidas: nivel 0 evita trabajo inútil.
    archivos[archivo] = [bytes, { level: 0 }]
    return { archivo, tipo: blob.type, sha256: await huella(bytes) }
  }

  const enRespaldo: PrendaEnRespaldo[] = []
  for (const [n, prenda] of prendas.entries()) {
    enRespaldo.push({
      ...prenda,
      imagenRecortada: await agregar('prendas', n, prenda.imagenRecortada),
      thumbnail: await agregar('miniaturas', n, prenda.thumbnail),
    })
  }

  const datos: Datos = {
    formato: FORMATO,
    version: VERSION_DATOS,
    exportadoEn: new Date().toISOString(),
    prendas: enRespaldo,
    outfits,
    ajustes,
  }
  archivos[ARCHIVO_DATOS] = strToU8(JSON.stringify(datos))

  const bytes = await new Promise<Uint8Array>((ok, falla) =>
    zip(archivos, (error, salida) => (error ? falla(error) : ok(salida))),
  )
  return new Blob([bytes as Uint8Array<ArrayBuffer>], { type: 'application/zip' })
}

const esObjeto = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)
const esTexto = (v: unknown): v is string => typeof v === 'string'
const esNumero = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const esLista = (v: unknown, prueba: (x: unknown) => boolean) => Array.isArray(v) && v.every(prueba)
const esUnoDe = (lista: readonly string[]) => (v: unknown) => esTexto(v) && lista.includes(v)
const esTextoONulo = (v: unknown) => v === null || esTexto(v)
const esRef = (v: unknown) =>
  esObjeto(v) && esTexto(v.archivo) && esTexto(v.tipo) && esTexto(v.sha256)

const esPrenda = (v: unknown) =>
  esObjeto(v) && esTexto(v.id) && v.id !== '' && esUnoDe(CATEGORIAS)(v.categoria) &&
  esRef(v.imagenRecortada) && esRef(v.thumbnail) && esTexto(v.colorDominante) &&
  esLista(v.paleta, esTexto) && esUnoDe(TONOS)(v.tono) && esNumero(v.saturacion) &&
  esNumero(v.formalidad) && esLista(v.estacion, esUnoDe(ESTACIONES)) &&
  typeof v.tieneLogo === 'boolean' && esUnoDe(TAMANOS_LOGO)(v.tamanoLogo) &&
  typeof v.esFavorita === 'boolean' && esNumero(v.creadoEn)

const esOutfit = (v: unknown) =>
  esObjeto(v) && esTexto(v.id) && v.id !== '' && esLista(v.prendasIds, esTexto) &&
  esTextoONulo(v.intencion) && esTextoONulo(v.colorAncla) && esTextoONulo(v.prendaFija) &&
  esNumero(v.generadoEn) && typeof v.esFavorito === 'boolean'

const esAjustes = (v: unknown) =>
  esObjeto(v) && v.id === 'app' && esUnoDe(['dia', 'noche'])(v.escena) && esNumero(v.version) &&
  esObjeto(v.perfilEstilo) &&
  esUnoDe(['dominante', 'frecuente', 'ocasional'])(v.perfilEstilo.totalBlack) &&
  esUnoDe(['ninguno', 'chicos', 'todos'])(v.perfilEstilo.logos) &&
  esUnoDe(['evitar', 'permitir'])(v.perfilEstilo.estampados) &&
  typeof v.perfilEstilo.lentesDorados === 'boolean' && typeof v.perfilEstilo.esclavaOro === 'boolean'

function validarDatos(crudo: Uint8Array | undefined): Datos {
  let datos: unknown
  try {
    datos = crudo && JSON.parse(strFromU8(crudo))
  } catch {
    throw new ErrorRespaldo('El respaldo está dañado: no se pueden leer sus datos. No se cambió nada.')
  }
  if (!esObjeto(datos) || datos.formato !== FORMATO) {
    throw new ErrorRespaldo('Ese archivo no es un respaldo de AP Stylist. Elige el .zip que exportaste desde aquí.')
  }
  if (!esNumero(datos.version) || datos.version > VERSION_DATOS) {
    throw new ErrorRespaldo('Este respaldo es de una versión más nueva de la app. Actualiza la app e inténtalo otra vez.')
  }
  if (!esLista(datos.prendas, esPrenda) || !esLista(datos.outfits, esOutfit) || !esAjustes(datos.ajustes)) {
    throw new ErrorRespaldo('El respaldo está incompleto o dañado. No se cambió nada.')
  }
  return datos as unknown as Datos
}

/**
 * Restaura un respaldo. Comprueba TODO antes de escribir y escribe en una sola
 * transacción: o entra completo o no cambia nada. Las prendas que ya están en
 * el clóset y no vienen en el respaldo se conservan.
 */
export async function importarRespaldo(archivo: Blob, base: BaseAP = db): Promise<ResultadoImportacion> {
  const entrada = new Uint8Array(await archivo.arrayBuffer())
  const contenido = await new Promise<Unzipped>((ok, falla) =>
    unzip(entrada, (error, salida) => (error ? falla(error) : ok(salida))),
  ).catch(() => {
    throw new ErrorRespaldo('Ese archivo no es un .zip válido o está dañado. No se cambió nada.')
  })
  const datos = validarDatos(contenido[ARCHIVO_DATOS])

  const imagen = async (ref: RefImagen): Promise<Blob> => {
    const bytes = contenido[ref.archivo] as Uint8Array<ArrayBuffer> | undefined
    if (!bytes || (await huella(bytes)) !== ref.sha256) {
      throw new ErrorRespaldo('Falta una imagen del respaldo o está dañada. No se cambió nada.')
    }
    return new Blob([bytes], { type: ref.tipo })
  }

  const prendas: Garment[] = []
  for (const p of datos.prendas) {
    prendas.push({
      ...p,
      imagenRecortada: await imagen(p.imagenRecortada),
      thumbnail: await imagen(p.thumbnail),
    })
  }

  return base.transaction('rw', base.garments, base.outfits, base.settings, async () => {
    const ids = [...new Set(prendas.map((p) => p.id))]
    const existentes = await base.garments.where('id').anyOf(ids).count()
    await base.garments.bulkPut(prendas)
    await base.outfits.bulkPut(datos.outfits)
    await base.settings.put({ ...datos.ajustes, version: VERSION_DATOS })
    return { nuevas: ids.length - existentes, actualizadas: existentes }
  })
}

export const nombreRespaldo = (fecha = new Date()) => {
  const dos = (n: number) => String(n).padStart(2, '0')
  return `ap-stylist-${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}.zip`
}
