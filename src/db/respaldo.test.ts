import 'fake-indexeddb/auto'
import { unzipSync, zipSync } from 'fflate'
import { afterEach, describe, expect, it } from 'vitest'
import { BaseAP, guardarAjustes, leerAjustes } from './db'
import { AJUSTES_INICIALES, CATEGORIAS, SECCIONES, type Garment, type Outfit } from './modelo'
import { crearRespaldo, importarRespaldo } from './respaldo'

const abiertas: BaseAP[] = []
const nuevaBase = () => {
  const base = new BaseAP(`prueba-${crypto.randomUUID()}`)
  abiertas.push(base)
  return base
}
afterEach(async () => {
  await Promise.all(abiertas.splice(0).map((b) => b.delete()))
})

const bytesAlAzar = (n: number) => crypto.getRandomValues(new Uint8Array(n))
const prenda = (i: number): Garment => ({
  id: crypto.randomUUID(),
  categoria: CATEGORIAS[i % CATEGORIAS.length]!,
  imagenRecortada: new Blob([bytesAlAzar(5000 + i)], { type: 'image/webp' }),
  thumbnail: new Blob([bytesAlAzar(400 + i)], { type: 'image/webp' }),
  colorDominante: '#101010',
  paleta: ['#101010', '#fafafa'],
  tono: 'oscuro',
  saturacion: i / 100,
  formalidad: (i % 5) + 1,
  estacion: ['otono', 'invierno'],
  tieneLogo: i % 2 === 0,
  tamanoLogo: i % 2 === 0 ? 'small' : 'none',
  esFavorita: i % 3 === 0,
  creadoEn: 1_700_000_000_000 + i,
})
const plano = async (p: Garment) => ({
  ...p,
  imagenRecortada: [p.imagenRecortada.type, ...new Uint8Array(await p.imagenRecortada.arrayBuffer())].join(),
  thumbnail: [p.thumbnail.type, ...new Uint8Array(await p.thumbnail.arrayBuffer())].join(),
})
const contenido = async (b: BaseAP) =>
  Promise.all((await b.garments.orderBy('creadoEn').toArray()).map(plano))

describe('respaldo', () => {
  it('restaura 90 prendas idénticas, con imágenes, outfits y ajustes', async () => {
    const origen = nuevaBase()
    const prendas = Array.from({ length: 90 }, (_, i) => prenda(i))
    const outfit: Outfit = {
      id: 'o1', prendasIds: [prendas[0]!.id, prendas[1]!.id], intencion: 'rancho',
      colorAncla: null, prendaFija: prendas[0]!.id, generadoEn: 5, esFavorito: true,
    }
    await origen.garments.bulkAdd(prendas)
    await origen.outfits.add(outfit)
    await guardarAjustes({ escena: 'dia' }, origen)

    const destino = nuevaBase()
    const r = await importarRespaldo(await crearRespaldo(origen), destino)

    expect(r).toEqual({ nuevas: 90, actualizadas: 0 })
    expect(await contenido(destino)).toEqual(await contenido(origen))
    expect(await destino.outfits.toArray()).toEqual([outfit])
    expect((await leerAjustes(destino)).escena).toBe('dia')
  })

  it('conserva las prendas que no vienen en el respaldo y no duplica', async () => {
    const base = nuevaBase()
    await base.garments.add(prenda(1))
    const zip = await crearRespaldo(base)
    await base.garments.add(prenda(2))
    expect(await importarRespaldo(zip, base)).toEqual({ nuevas: 0, actualizadas: 1 })
    expect(await base.garments.count()).toBe(2)
  })

  it('funciona con el clóset vacío', async () => {
    const zip = await crearRespaldo(nuevaBase())
    const destino = nuevaBase()
    expect(await importarRespaldo(zip, destino)).toEqual({ nuevas: 0, actualizadas: 0 })
    expect(await leerAjustes(destino)).toEqual(AJUSTES_INICIALES)
  })

  it.each([
    ['imagen alterada', (z: Record<string, Uint8Array>) => { z['prendas/1.webp']![10]! ^= 255 }],
    ['imagen faltante', (z: Record<string, Uint8Array>) => { delete z['miniaturas/2.webp'] }],
    ['datos ilegibles', (z: Record<string, Uint8Array>) => { z['datos.json'] = new Uint8Array([123]) }],
    ['sin datos', (z: Record<string, Uint8Array>) => { delete z['datos.json'] }],
  ])('rechaza un respaldo con %s sin tocar el clóset', async (_nombre, danar) => {
    const origen = nuevaBase()
    await origen.garments.bulkAdd([prenda(1), prenda(2), prenda(3)])
    const partes = unzipSync(new Uint8Array(await (await crearRespaldo(origen)).arrayBuffer()))
    danar(partes)
    const destino = nuevaBase()
    await destino.garments.add(prenda(9))
    const antes = await contenido(destino)
    const danado = new Blob([zipSync(partes) as Uint8Array<ArrayBuffer>])
    await expect(importarRespaldo(danado, destino)).rejects.toThrow()
    expect(await contenido(destino)).toEqual(antes)
  })

  it('rechaza archivos que no son zip', async () => {
    await expect(importarRespaldo(new Blob(['hola']), nuevaBase())).rejects.toThrow(/zip/)
  })
})

it('cada categoría aparece en una sola sección del clóset', () => {
  expect(SECCIONES.flatMap((s) => s.categorias).sort()).toEqual([...CATEGORIAS].sort())
})
