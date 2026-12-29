/**
 * Pede ao navegador que não apague os dados quando faltar espaço. A recusa, ou a falta do
 * recurso, não impede o uso.
 */
export async function pedirPersistencia(): Promise<boolean> {
  if (!('storage' in navigator) || !('persist' in navigator.storage)) return false;
  return navigator.storage.persist().catch(() => false);
}
