import { both, type Text } from './text'

export const owner = 'Muhammad Akbar Iqvi'
export const email = 'muhammadakbariqvi@gmail.com'
export const social = [
  { name: 'GitHub', href: 'https://github.com/AkbarL090' },
  { name: 'LinkedIn', href: 'https://www.linkedin.com/in/muhammad-akbar-iqvi-115989355/' },
  { name: 'Instagram', href: 'https://www.instagram.com/akbar_iqvi/' },
]

export const navigation: { anchor: string; label: Text }[] = [
  { anchor: 'studio', label: { en: 'Projects', id: 'Proyek' } },
  { anchor: 'about', label: { en: 'About', id: 'Tentang' } },
  { anchor: 'skills', label: { en: 'Skills', id: 'Keahlian' } },
  { anchor: 'contact', label: { en: 'Contact', id: 'Kontak' } },
]

export const homeMeta: { title: Text; description: Text } = {
  title: { en: 'Muhammad Akbar Iqvi, robotics engineering portfolio', id: 'Muhammad Akbar Iqvi, portofolio rekayasa robotika' },
  description: {
    en: 'Robotics engineering student at Politeknik Negeri Batam. Humanoid goalkeeper decisions, motion tools, localization and depth vision with Barelang FC.',
    id: 'Mahasiswa Rekayasa Robotika Politeknik Negeri Batam. Keputusan kiper humanoid, alat penyusun gerakan, lokalisasi, dan depth vision bersama Barelang FC.',
  },
}

const roboCup = 'https://www.polibatam.ac.id/en/barelang-fc-polibatam-wins-2nd-place-in-the-best-custom-humanoid-robot-award-at-robocup-2026-in-korea/'
export const roboRoarZ = 'https://www.polibatam.ac.id/en/polibatam-secures-5th-place-at-the-international-roboroarz-singapore-2026-robotics-competition/'

type Entry = { title: Text; body: Text; href?: string }
/** Hanya fakta yang sudah dikonfirmasi pemilik. Hasil tim disebut sebagai hasil tim. */
export const journey: { period: Text; entries: Entry[] }[] = [
  {
    period: { en: 'School', id: 'Sekolah' },
    entries: [{ title: both('SMKN 1 Batam'), body: { en: 'Vocational school, Industrial Electronics.', id: 'Jurusan Elektronika Industri.' } }],
  },
  {
    period: both('2024'),
    entries: [{ title: both('Politeknik Negeri Batam'), body: { en: 'Started with humanoid robotics.', id: 'Mulai mendalami robot humanoid.' } }],
  },
  {
    period: both('2025'),
    entries: [{ title: both('International PBL Expo'), body: { en: 'Second place, Manufacturing Fabrication Process.', id: 'Juara kedua, Manufacturing Fabrication Process.' } }],
  },
  {
    period: both('2026'),
    entries: [
      {
        title: both('RoboCup, Incheon'), href: roboCup,
        body: { en: 'Barelang FC placed second in the Best Custom Humanoid Robot Award.', id: 'Barelang FC meraih peringkat kedua Best Custom Humanoid Robot Award.' },
      },
      {
        title: both('RoboRoarZ, Singapore'), href: roboRoarZ,
        body: { en: 'Our team placed fifth in the Tertiary League Physical Robotics Challenge.', id: 'Tim kami meraih peringkat kelima di Tertiary League Physical Robotics Challenge.' },
      },
      {
        title: both('International PBL Expo'),
        body: { en: 'Second place, Manufacturing Fabrication Products and Design Concepts.', id: 'Juara kedua, Manufacturing Fabrication Products dan Design Concepts.' },
      },
      {
        title: { en: 'Outstanding Student', id: 'Mahasiswa Berprestasi' },
        body: { en: 'I received the Mahasiswa Berprestasi award.', id: 'Penghargaan yang saya terima pada 2026.' },
      },
    ],
  },
]

/** `part` adalah bagian tubuh robot yang menyala saat keahlian disorot, dari kaki (0) sampai kepala (1). */
type Skill = { name: Text; items: Text; part: [number, number] }
export const skills: { left: Skill[]; right: Skill[] } = {
  left: [
    { name: both('Hardware'), items: both('Depth camera, Jetson Xavier, Radxa'), part: [0.86, 1] },
    { name: { en: 'Embedded systems', id: 'Sistem tertanam' }, items: both('Arduino, ESP32, ESP8266'), part: [0.52, 0.86] },
    { name: { en: 'Software and tools', id: 'Perangkat lunak dan alat' }, items: both('Ubuntu, MuJoCo, RViz, PyQt5, Git, Vite'), part: [0, 1] },
  ],
  right: [
    { name: { en: 'Programming', id: 'Pemrograman' }, items: both('Python, C++, JavaScript, TypeScript, Lua'), part: [0.52, 0.86] },
    { name: { en: 'Robotics', id: 'Robotika' }, items: { en: 'ROS 2, inverse kinematics, odometry, particle filter, RANSAC', id: 'ROS 2, inverse kinematics, odometri, particle filter, RANSAC' }, part: [0, 0.52] },
  ],
}
