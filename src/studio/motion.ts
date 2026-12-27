import type { Text } from '../content/text'

/** Urutan kanal dan gerakan "Sapa" berasal dari examples/wave.lua di repositori BFC Motion Studio. */
export const channels = [
  'head_yaw', 'head_pitch',
  'left_shoulder_pitch', 'left_shoulder_roll', 'left_elbow_pitch',
  'left_hip_yaw', 'left_hip_roll', 'left_hip_pitch', 'left_knee_pitch', 'left_ankle_pitch', 'left_ankle_roll',
  'right_hip_yaw', 'right_hip_roll', 'right_hip_pitch', 'right_knee_hip', 'right_ankle_pitch', 'right_ankle_roll',
  'right_shoulder_pitch', 'right_shoulder_roll', 'right_elbow_pitch',
] as const
export type Channel = (typeof channels)[number]
export type Pose = Record<Channel, number>
export type Keyframe = { name: Text; duration: number; pose: Pose }

const legs = [0, 2.29, -47, -47, -33, -2.29, 0, 0, -47, -47, -32, 2.29]
const pose = (rightArm: number[]) => {
  const values = [0, 10, 90, 5, -15, ...legs, ...rightArm]
  return Object.fromEntries(channels.map((name, index) => [name, values[index]])) as Pose
}

export const wave: Keyframe[] = [
  { name: { en: 'Start', id: 'Awal' }, duration: 0.6, pose: pose([110, -25, -72]) },
  { name: { en: 'Raise arm', id: 'Angkat lengan' }, duration: 1, pose: pose([0, -25, -100]) },
  { name: { en: 'Wave', id: 'Sapa' }, duration: 0.5, pose: pose([-20, -25, -110]) },
  { name: { en: 'Return', id: 'Kembali' }, duration: 1.1, pose: pose([110, -25, -72]) },
]
/** Pose awal bawaan Studio, titik mulai setiap pemutaran. */
export const rest: Pose = { ...pose([112, -5, -86]), head_pitch: 35, left_shoulder_pitch: 120, left_elbow_pitch: -86 }

export const totalDuration = (frames: Keyframe[]) => frames.reduce((sum, frame) => sum + frame.duration, 0)

/** Interpolasi linear antar keyframe, sama seperti mode kinematik di aplikasi desktop. */
export function sample(frames: Keyframe[], time: number): { pose: Pose; index: number } {
  let from = rest, left = time
  for (const [index, frame] of frames.entries()) {
    if (left < frame.duration) {
      const fraction = left / frame.duration
      return { index, pose: Object.fromEntries(channels.map((name) => [name, from[name] + (frame.pose[name] - from[name]) * fraction])) as Pose }
    }
    left -= frame.duration
    from = frame.pose
  }
  return { index: frames.length - 1, pose: from }
}

export const joints: { channel: Channel; label: Text; min: number; max: number }[] = [
  { channel: 'head_yaw', label: { en: 'Head yaw', id: 'Kepala, kiri kanan' }, min: -90, max: 90 },
  { channel: 'head_pitch', label: { en: 'Head pitch', id: 'Kepala, atas bawah' }, min: -45, max: 60 },
  { channel: 'right_shoulder_pitch', label: { en: 'Right shoulder pitch', id: 'Bahu kanan, pitch' }, min: -120, max: 160 },
  { channel: 'right_shoulder_roll', label: { en: 'Right shoulder roll', id: 'Bahu kanan, roll' }, min: -120, max: 20 },
  { channel: 'right_elbow_pitch', label: { en: 'Right elbow', id: 'Siku kanan' }, min: -150, max: 20 },
  { channel: 'left_elbow_pitch', label: { en: 'Left elbow', id: 'Siku kiri' }, min: -150, max: 20 },
]
