import { describe, expect, it } from 'vitest'
import { CLOUDS, CLOUDS_BEFORE_END, cloudImage, cloudsDue, cloudTransform } from './clouds'

describe('cloudsDue', () => {
  it.each([
    [6, 4.6, false],
    [6, 4.61, false],
    [4, 2.6, false],
    [6, 1, true],
    [NaN, 0, true],
  ])('is due with duration %s at %s s (ended %s)', (duration, currentTime, ended) => {
    expect(cloudsDue(duration, currentTime, ended)).toBe(true)
  })

  it.each([
    [6, 4.5],
    [6, 4.59],
    [NaN, 3],
    [Infinity, 3],
  ])('is not due with duration %s at %s s', (duration, currentTime) => {
    expect(cloudsDue(duration, currentTime, false)).toBe(false)
  })

  it('starts 1.4 s before the end', () => {
    expect(CLOUDS_BEFORE_END).toBe(1.4)
  })
})

describe('cloud path', () => {
  it('has the 11 clouds of the mock', () => {
    expect(CLOUDS).toHaveLength(11)
  })

  it('builds the mock tf() transform for each pose', () => {
    expect(cloudTransform([-90, -60, 0.8])).toBe('translate(calc(-50% + -90vw), calc(-54% + -60vh)) scale(0.8)')
    expect(cloudTransform([0, -6, 1.4])).toBe('translate(calc(-50% + 0vw), calc(-54% + -6vh)) scale(1.4)')
  })

  it('matches the mock table start → cover → part for every cloud', () => {
    expect(CLOUDS.map((poses) => poses.map(cloudTransform))).toMatchInlineSnapshot(`
      [
        [
          "translate(calc(-50% + -90vw), calc(-54% + -60vh)) scale(0.8)",
          "translate(calc(-50% + -26vw), calc(-54% + -38vh)) scale(1.25)",
          "translate(calc(-50% + -120vw), calc(-54% + -70vh)) scale(1.6)",
        ],
        [
          "translate(calc(-50% + 90vw), calc(-54% + -55vh)) scale(0.8)",
          "translate(calc(-50% + 28vw), calc(-54% + -30vh)) scale(1.25)",
          "translate(calc(-50% + 125vw), calc(-54% + -60vh)) scale(1.6)",
        ],
        [
          "translate(calc(-50% + -100vw), calc(-54% + -10vh)) scale(0.8)",
          "translate(calc(-50% + -30vw), calc(-54% + -12vh)) scale(1.3)",
          "translate(calc(-50% + -135vw), calc(-54% + -15vh)) scale(1.7)",
        ],
        [
          "translate(calc(-50% + 100vw), calc(-54% + 0vh)) scale(0.8)",
          "translate(calc(-50% + 30vw), calc(-54% + -4vh)) scale(1.3)",
          "translate(calc(-50% + 135vw), calc(-54% + 0vh)) scale(1.7)",
        ],
        [
          "translate(calc(-50% + -95vw), calc(-54% + 35vh)) scale(0.8)",
          "translate(calc(-50% + -26vw), calc(-54% + 14vh)) scale(1.3)",
          "translate(calc(-50% + -130vw), calc(-54% + 30vh)) scale(1.7)",
        ],
        [
          "translate(calc(-50% + 95vw), calc(-54% + 40vh)) scale(0.8)",
          "translate(calc(-50% + 28vw), calc(-54% + 20vh)) scale(1.3)",
          "translate(calc(-50% + 130vw), calc(-54% + 40vh)) scale(1.7)",
        ],
        [
          "translate(calc(-50% + -70vw), calc(-54% + 85vh)) scale(0.8)",
          "translate(calc(-50% + -22vw), calc(-54% + 40vh)) scale(1.25)",
          "translate(calc(-50% + -110vw), calc(-54% + 90vh)) scale(1.6)",
        ],
        [
          "translate(calc(-50% + 70vw), calc(-54% + 85vh)) scale(0.8)",
          "translate(calc(-50% + 24vw), calc(-54% + 44vh)) scale(1.25)",
          "translate(calc(-50% + 110vw), calc(-54% + 95vh)) scale(1.6)",
        ],
        [
          "translate(calc(-50% + 0vw), calc(-54% + -95vh)) scale(0.8)",
          "translate(calc(-50% + 0vw), calc(-54% + -44vh)) scale(1.3)",
          "translate(calc(-50% + 0vw), calc(-54% + -110vh)) scale(1.6)",
        ],
        [
          "translate(calc(-50% + 0vw), calc(-54% + 100vh)) scale(0.9)",
          "translate(calc(-50% + 0vw), calc(-54% + 28vh)) scale(1.35)",
          "translate(calc(-50% + 0vw), calc(-54% + 110vh)) scale(1.8)",
        ],
        [
          "translate(calc(-50% + 0vw), calc(-54% + 30vh)) scale(0.4)",
          "translate(calc(-50% + 0vw), calc(-54% + -6vh)) scale(1.4)",
          "translate(calc(-50% + 0vw), calc(-54% + -30vh)) scale(2.1)",
        ],
      ]
    `)
  })

  it('takes turns between the three cloud images', () => {
    expect(CLOUDS.map((_, i) => cloudImage(i))).toEqual([
      ...Array(3).fill(['/intro/cloud-1.png', '/intro/cloud-2.png', '/intro/cloud-3.png']).flat(),
      '/intro/cloud-1.png',
      '/intro/cloud-2.png',
    ])
  })
})
