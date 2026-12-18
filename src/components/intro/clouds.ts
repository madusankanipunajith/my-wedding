/** The clouds start rolling in this many seconds before the film ends (during the embrace). */
export const CLOUDS_BEFORE_END = 1.4

/** x in vw and y in vh from the centre, and scale. */
export type CloudPose = readonly [x: number, y: number, scale: number]

/** Each cloud's start, covering and parted poses, from docs/design/intro-mock.html. */
export const CLOUDS: readonly (readonly [start: CloudPose, cover: CloudPose, part: CloudPose])[] = [
  [[-90, -60, 0.8], [-26, -38, 1.25], [-120, -70, 1.6]],
  [[90, -55, 0.8], [28, -30, 1.25], [125, -60, 1.6]],
  [[-100, -10, 0.8], [-30, -12, 1.3], [-135, -15, 1.7]],
  [[100, 0, 0.8], [30, -4, 1.3], [135, 0, 1.7]],
  [[-95, 35, 0.8], [-26, 14, 1.3], [-130, 30, 1.7]],
  [[95, 40, 0.8], [28, 20, 1.3], [130, 40, 1.7]],
  [[-70, 85, 0.8], [-22, 40, 1.25], [-110, 90, 1.6]],
  [[70, 85, 0.8], [24, 44, 1.25], [110, 95, 1.6]],
  [[0, -95, 0.8], [0, -44, 1.3], [0, -110, 1.6]],
  [[0, 100, 0.9], [0, 28, 1.35], [0, 110, 1.8]],
  [[0, 30, 0.4], [0, -6, 1.4], [0, -30, 2.1]],
]

const IMAGES = ['/intro/cloud-1.png', '/intro/cloud-2.png', '/intro/cloud-3.png']

/** The three cloud images take turns, as in the mock. */
export function cloudImage(index: number): string {
  return IMAGES[index % IMAGES.length]
}

/** For a cloud anchored by its top-left corner at the centre of the screen. */
export function cloudTransform([x, y, scale]: CloudPose): string {
  return `translate(calc(-50% + ${x}vw), calc(-54% + ${y}vh)) scale(${scale})`
}

/** Absorbs float error, e.g. 6 - 4.6 = 1.4000000000000004. */
const EPSILON = 1e-6

/** Times the clouds from the film's real duration; an unknown duration is never due until the film ends. */
export function cloudsDue(duration: number, currentTime: number, ended: boolean): boolean {
  if (ended) return true
  if (!Number.isFinite(duration)) return false
  return duration - currentTime <= CLOUDS_BEFORE_END + EPSILON
}
