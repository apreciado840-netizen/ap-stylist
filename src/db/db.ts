import Dexie, { type Table } from 'dexie'
import { AJUSTES_INICIALES, type Garment, type Outfit, type Settings } from './modelo'

export class BaseAP extends Dexie {
  garments!: Table<Garment, string>
  outfits!: Table<Outfit, string>
  settings!: Table<Settings, string>

  constructor(nombre = 'ap-stylist') {
    super(nombre)
    this.version(1).stores({
      garments: 'id, [categoria+creadoEn], creadoEn',
      outfits: 'id, generadoEn',
      settings: 'id',
    })
  }
}

export const db = new BaseAP()

export async function leerAjustes(base: BaseAP = db): Promise<Settings> {
  return (await base.settings.get('app')) ?? AJUSTES_INICIALES
}

export async function guardarAjustes(
  cambios: Partial<Omit<Settings, 'id' | 'version'>>,
  base: BaseAP = db,
): Promise<void> {
  await base.transaction('rw', base.settings, async () => {
    await base.settings.put({ ...(await leerAjustes(base)), ...cambios })
  })
}
