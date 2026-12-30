export const CATEGORIAS = [
  'lentes', 'gorra', 'pulsera', 'reloj', 'camiseta', 'camisa', 'manga-larga', 'sueter',
  'sudadera', 'chamarra', 'pantalon', 'short', 'tenis', 'zapatos', 'cinturon',
] as const
export type Categoria = (typeof CATEGORIAS)[number]

export const TONOS = ['claro', 'medio', 'oscuro'] as const
export type Tono = (typeof TONOS)[number]

export const TAMANOS_LOGO = ['none', 'small', 'large'] as const
export type TamanoLogo = (typeof TAMANOS_LOGO)[number]

export const ESTACIONES = ['primavera', 'verano', 'otono', 'invierno'] as const
export type Estacion = (typeof ESTACIONES)[number]

export type Escena = 'dia' | 'noche'

export interface Garment {
  id: string
  categoria: Categoria
  imagenRecortada: Blob
  thumbnail: Blob
  /** Color hexadecimal, por ejemplo "#1a1a1a". */
  colorDominante: string
  paleta: string[]
  tono: Tono
  /** 0 = neutro, 1 = color puro. */
  saturacion: number
  /** 1 = deportivo, 5 = formal. */
  formalidad: number
  estacion: Estacion[]
  tieneLogo: boolean
  tamanoLogo: TamanoLogo
  esFavorita: boolean
  /** Milisegundos desde epoch. */
  creadoEn: number
}

export interface Outfit {
  id: string
  prendasIds: string[]
  intencion: string | null
  colorAncla: string | null
  prendaFija: string | null
  generadoEn: number
  esFavorito: boolean
}

export interface PerfilEstilo {
  totalBlack: 'dominante' | 'frecuente' | 'ocasional'
  logos: 'ninguno' | 'chicos' | 'todos'
  estampados: 'evitar' | 'permitir'
  lentesDorados: boolean
  esclavaOro: boolean
}

export interface Settings {
  id: 'app'
  escena: Escena
  perfilEstilo: PerfilEstilo
  version: number
}

export const VERSION_DATOS = 1

export const AJUSTES_INICIALES: Settings = {
  id: 'app',
  escena: 'noche',
  perfilEstilo: {
    totalBlack: 'dominante',
    logos: 'chicos',
    estampados: 'evitar',
    lentesDorados: true,
    esclavaOro: true,
  },
  version: VERSION_DATOS,
}

/** Secciones de Mi Clóset, en el orden en que se muestran. */
export const SECCIONES: { nombre: string; categorias: Categoria[] }[] = [
  { nombre: 'Lentes', categorias: ['lentes'] },
  { nombre: 'Gorras', categorias: ['gorra'] },
  { nombre: 'Accesorios de muñeca', categorias: ['pulsera', 'reloj'] },
  { nombre: 'Camisetas', categorias: ['camiseta'] },
  { nombre: 'Camisas', categorias: ['camisa'] },
  { nombre: 'Manga larga', categorias: ['manga-larga'] },
  { nombre: 'Suéteres', categorias: ['sueter'] },
  { nombre: 'Sudaderas', categorias: ['sudadera'] },
  { nombre: 'Chamarras', categorias: ['chamarra'] },
  { nombre: 'Pantalones', categorias: ['pantalon'] },
  { nombre: 'Shorts', categorias: ['short'] },
  { nombre: 'Tenis', categorias: ['tenis'] },
  { nombre: 'Zapatos', categorias: ['zapatos'] },
  { nombre: 'Cinturones', categorias: ['cinturon'] },
]
