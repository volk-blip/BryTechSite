/** Anything on the site can open the blueprint; the host listens. */
export const BLUEPRINT_EVENT = 'bt:blueprint';

export function openBlueprint() {
  window.dispatchEvent(new Event(BLUEPRINT_EVENT));
}
