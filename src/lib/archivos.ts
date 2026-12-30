/**
 * Entrega un archivo al usuario. En pantallas táctiles usa la hoja de compartir
 * (en una PWA de iOS es la vía confiable para llegar a "Guardar en Archivos");
 * en las demás, una descarga normal.
 */
export async function guardarArchivo(archivo: File): Promise<'guardado' | 'pendiente'> {
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [archivo] })) {
    try {
      await navigator.share({ files: [archivo] })
      return 'guardado'
    } catch {
      return 'pendiente' // canceló, o iOS pide un toque nuevo
    }
  }
  const url = URL.createObjectURL(archivo)
  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = archivo.name
  document.body.append(enlace)
  enlace.click()
  enlace.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
  return 'guardado'
}
