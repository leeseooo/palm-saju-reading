import type { HandLandmarkerResult } from '@mediapipe/tasks-vision'
import { computeHandFeatures } from './handFeatures'
import type { HandFeatures, Handedness } from '../../types'

// Self-hosted so the app works offline and under any base path (no CDN
// dependency, no hard-coded absolute origin). Files were copied from
// node_modules/@mediapipe/tasks-vision/wasm and downloaded from
// https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task
// See README for how to refresh them.
const WASM_BASE_PATH = `${import.meta.env.BASE_URL}mediapipe/wasm`
const MODEL_ASSET_PATH = `${import.meta.env.BASE_URL}mediapipe/hand_landmarker.task`

let landmarkerPromise: ReturnType<typeof createLandmarker> | null = null

async function createLandmarker() {
  const { FilesetResolver, HandLandmarker } = await import('@mediapipe/tasks-vision')
  const fileset = await FilesetResolver.forVisionTasks(WASM_BASE_PATH)

  return HandLandmarker.createFromOptions(fileset, {
    baseOptions: {
      modelAssetPath: MODEL_ASSET_PATH,
      delegate: 'GPU',
    },
    runningMode: 'IMAGE',
    numHands: 1,
    minHandDetectionConfidence: 0.5,
    minHandPresenceConfidence: 0.5,
  })
}

async function getLandmarker() {
  landmarkerPromise ??= createLandmarker().catch((error) => {
    // Allow a later retry instead of permanently caching a failed load.
    landmarkerPromise = null
    throw error
  })
  return landmarkerPromise
}

export interface HandDetectionResult {
  features: HandFeatures
  landmarks: Array<{ x: number; y: number; z?: number }>
}

export class NoHandDetectedError extends Error {
  constructor() {
    super('이미지에서 손을 찾지 못했습니다.')
    this.name = 'NoHandDetectedError'
  }
}

function pickHandedness(result: HandLandmarkerResult, handIndex: number): Handedness {
  const category = result.handedness[handIndex]?.[0]
  return category?.categoryName === 'Left' ? 'left' : 'right'
}

export async function detectHandFromImage(image: HTMLImageElement): Promise<HandDetectionResult> {
  const landmarker = await getLandmarker()
  const result = landmarker.detect(image)

  if (!result.landmarks.length) {
    throw new NoHandDetectedError()
  }

  const landmarks = result.landmarks[0]
  const handedness = pickHandedness(result, 0)
  const features = computeHandFeatures(landmarks, handedness)

  return { features, landmarks }
}

/** Releases the underlying WASM task. Useful for tests / hot reload. */
export async function disposeHandLandmarker() {
  if (!landmarkerPromise) return
  const landmarker = await landmarkerPromise.catch(() => null)
  landmarker?.close()
  landmarkerPromise = null
}
