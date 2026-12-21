import type { Guardado } from "./tipos"

// Las páginas se guardan en este navegador. Las plantillas leen la misma clave para mostrar "?sitio=id".
const CLAVE = "maitre-sitios"

type Mapa = Record<string, Guardado>

export function leerTodos(): Mapa {
  try {
    const m = JSON.parse(localStorage.getItem(CLAVE) || "{}")
    return m && typeof m === "object" ? m : {}
  } catch {
    return {}
  }
}

export function listar(): Guardado[] {
  return Object.values(leerTodos())
    .filter((g) => g && g.sitio)
    .sort((a, b) => (a.actualizado < b.actualizado ? 1 : -1))
}

export function leer(id: string): Guardado | null {
  return leerTodos()[id] ?? null
}

/** Devuelve false si el navegador no dejó guardar (por ejemplo, sin espacio por muchas fotos). */
export function guardar(g: Guardado): boolean {
  const todos = leerTodos()
  todos[g.id] = g
  try {
    localStorage.setItem(CLAVE, JSON.stringify(todos))
    return true
  } catch {
    return false
  }
}

export function borrar(id: string) {
  const todos = leerTodos()
  delete todos[id]
  try {
    localStorage.setItem(CLAVE, JSON.stringify(todos))
  } catch {
    /* sin almacenamiento: no hay nada que borrar */
  }
}

export const nuevoId = () => Math.random().toString(36).slice(2, 10)
