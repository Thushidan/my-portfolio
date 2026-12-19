import { Vector3 } from 'three'
import { CAMP_ORIGIN } from './sceneBus'

// Where things stand in the camp (the portal clearing is at the world origin).
const CAMP = new Vector3(...CAMP_ORIGIN)
const at = (x: number, y: number, z: number) => CAMP.clone().add(new Vector3(x, y, z))

export const FIRE = at(1.0, 0, 0)
export const LUMEN_SPOT = at(2.55, 0, 0.75)
export const LUMEN_START = at(7.5, 0, -2.6)

// Camera framing in the camp: wide screens keep the fire and Lumen on the right
// (the text sits on the left); tall screens centre them between the text blocks.
export const CAMP_VIEW = {
  wide: { position: at(-0.5, 2.0, 8.5), target: at(-0.6, 1.0, 0), fov: 42 },
  tall: { position: at(1.75, 2.2, 9.6), target: at(1.8, 1.5, 0), fov: 52 },
}

// Portal clearing: the camera starts in front of the arch and flies through it.
// It looks a little below the arch so the arch sits above the page's controls.
export const PORTAL_VIEW = {
  start: new Vector3(0, 1.9, 10),
  charged: new Vector3(0, 1.85, 7.4),
  through: new Vector3(0, 1.8, -3),
  target: new Vector3(0, 0.6, 0),
}
