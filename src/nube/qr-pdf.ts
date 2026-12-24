import qrcode from "qrcode-generator"

import { RAIZ } from "@/lib/marca"

/**
 * PDF tamaño carta con el QR de la página: una hoja para la entrada o el mostrador y otra con
 * cuatro tarjetas para recortar. El QR va en vectores: se imprime nítido a cualquier tamaño.
 */
export async function descargarQr(nombre: string, url: string, tienda = false) {
  const { jsPDF } = await import("jspdf")
  const pdf = new jsPDF({ unit: "mm", format: "letter" })
  try {
    for (const [archivo, peso] of [
      ["Inter-SemiBold.ttf", "bold"],
      ["Inter-Regular.ttf", "normal"],
    ]) {
      const r = await fetch(`${RAIZ}fuentes/${archivo}`)
      if (!r.ok) throw new Error("sin letra")
      const b = new Uint8Array(await r.arrayBuffer())
      let s = ""
      for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000))
      pdf.addFileToVFS(archivo, btoa(s))
      pdf.addFont(archivo, "Inter", peso)
    }
  } catch {
    /* sin conexión: se usa Helvetica */
  }
  const letra = pdf.getFontList().Inter?.length === 2 ? "Inter" : "helvetica"
  const frase = tienda ? "Mira nuestra tienda" : "Mira nuestro menú"

  const qr = qrcode(0, "M")
  qr.addData(url)
  qr.make()
  const n = qr.getModuleCount()
  const dibujar = (x: number, y: number, lado: number) => {
    const m = lado / n
    pdf.setFillColor(0, 0, 0)
    for (let f = 0; f < n; f++)
      for (let c = 0; c < n; c++) {
        if (!qr.isDark(f, c)) continue
        // Los cuadros seguidos van en una sola barra, para que no queden líneas blancas entre ellos.
        let largo = 1
        while (c + largo < n && qr.isDark(f, c + largo)) largo++
        pdf.rect(x + c * m, y + f * m, largo * m + 0.02, m + 0.02, "F")
        c += largo
      }
  }
  const titulo = (cx: number, y: number, ancho: number, max: number, min: number) => {
    pdf.setFont(letra, "bold")
    let t = max
    pdf.setFontSize(t)
    while (t > min && pdf.getTextWidth(nombre) > ancho) pdf.setFontSize(--t)
    const lineas = (pdf.splitTextToSize(nombre, ancho) as string[]).slice(0, 2)
    pdf.text(lineas, cx, y, { align: "center", lineHeightFactor: 1.05 })
    return y + (lineas.length - 1) * t * 0.3528 * 1.05
  }
  const visible = url.replace(/^https?:\/\//, "")

  // Hoja 1: letrero
  pdf.setTextColor(20, 20, 20)
  let y = titulo(108, 52, 176, 46, 26)
  pdf.setFont(letra, "normal")
  pdf.setFontSize(20)
  pdf.text(frase, 108, y + 16, { align: "center" })
  y += 30
  dibujar(108 - 60, y, 120)
  pdf.setFontSize(15)
  pdf.text("Apunta la cámara de tu celular al código", 108, y + 138, { align: "center" })
  pdf.setFontSize(10)
  pdf.setTextColor(110, 110, 110)
  pdf.text(visible, 108, y + 147, { align: "center", maxWidth: 180 })

  // Hoja 2: cuatro tarjetas de mesa
  pdf.addPage("letter")
  pdf.setDrawColor(170, 170, 170)
  pdf.setLineWidth(0.2)
  pdf.setLineDashPattern([2, 2], 0)
  pdf.line(108, 0, 108, 279.4)
  pdf.line(0, 139.7, 216, 139.7)
  for (const [cx, y0] of [
    [54, 0],
    [162, 0],
    [54, 139.7],
    [162, 139.7],
  ]) {
    pdf.setTextColor(20, 20, 20)
    const fin = titulo(cx, y0 + 26, 88, 22, 13)
    dibujar(cx - 32, fin + 9, 64)
    pdf.setFont(letra, "normal")
    pdf.setFontSize(12)
    pdf.text(frase, cx, fin + 83, { align: "center" })
    pdf.setFontSize(8.5)
    pdf.setTextColor(110, 110, 110)
    pdf.text("Apunta la cámara de tu celular al código", cx, fin + 89, { align: "center" })
  }
  const archivo = nombre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9 ]+/g, "").trim() || "pagina"
  pdf.save(`QR ${archivo}.pdf`)
}
