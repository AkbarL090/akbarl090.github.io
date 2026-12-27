import { both, type Text } from './text'
import { roboRoarZ } from './site'

export type Slug = 'bfc-motion-studio' | 'goalkeeper' | 'robo-soccer-arena' | 'localization' | 'surface-inclination' | 'smorphi'
export type Project = {
  slug: Slug
  name: Text
  /** Judul halaman detail. */
  title: Text
  category: Text
  /** Kalimat untuk beranda. */
  summary: Text
  problem: Text
  contribution: Text
  sections: { heading: Text; body: Text }[]
  /** Kosongkan bila belum dikonfirmasi pemilik. */
  tools: string
  links: { label: Text; href: string }[]
  /** Gambar untuk pratinjau tautan. */
  image: string
}

const source: Text = { en: 'Read the source on GitHub', id: 'Lihat kode di GitHub' }
const approach: Text = { en: 'Technical approach', id: 'Pendekatan teknis' }
const behavior: Text = { en: 'System behavior', id: 'Perilaku sistem' }
const evidence: Text = { en: 'Evidence and limits', id: 'Bukti dan batasan' }

export const projects: Project[] = [
  {
    slug: 'bfc-motion-studio',
    name: both('BFC Motion Studio'),
    title: { en: 'Try a motion before the robot does', id: 'Coba gerakan sebelum robotnya mencoba' },
    category: { en: 'Humanoid robotics', id: 'Robotika humanoid' },
    summary: {
      en: 'A desktop editor I built to check humanoid poses in simulation before trying them on a real robot. This is a small version you can use here.',
      id: 'Editor desktop yang saya buat untuk memeriksa pose humanoid di simulasi sebelum dicoba pada robot asli. Ini versi kecil yang bisa Anda pakai di sini.',
    },
    problem: {
      en: 'The simulator window kept covering the editor, and the servo layout of one robot rarely fits another.',
      id: 'Jendela simulator sering menutupi editor, dan susunan servo satu robot belum tentu cocok dengan robot lain.',
    },
    contribution: {
      en: 'I put the MuJoCo simulation inside the editor, and wrote the keyframe timeline, the Lua import and export, and the support for other robots through URDF.',
      id: 'Saya memasukkan simulasi MuJoCo ke dalam editor, lalu membuat timeline keyframe, impor dan ekspor Lua, serta dukungan robot lain melalui URDF.',
    },
    sections: [
      {
        heading: { en: 'One window', id: 'Satu jendela' },
        body: {
          en: 'The outside camera and the robot’s head camera share one MuJoCo state. I can change an angle and see both views at once.',
          id: 'Kamera luar dan kamera kepala robot memakai state MuJoCo yang sama. Sudut bisa diubah sambil melihat kedua sudut pandang.',
        },
      },
      {
        heading: { en: 'Two ways to play', id: 'Dua cara memutar' },
        body: {
          en: 'Kinematic mode follows the keyframes exactly. Physics mode samples the same targets at simulation time and sends them to 18 simulated actuators.',
          id: 'Mode kinematik mengikuti keyframe secara langsung. Mode fisika mengambil target yang sama pada waktu simulasi dan mengirimnya ke 18 aktuator simulasi.',
        },
      },
      {
        heading: { en: 'Practice arenas', id: 'Arena latihan' },
        body: {
          en: 'Besides the robot alone, the editor has basketball, archery and rock climbing scenes for checking reach and camera view.',
          id: 'Selain robot saja, editor memiliki arena basket, panahan, dan panjat dinding untuk memeriksa jangkauan dan pandangan kamera.',
        },
      },
      {
        heading: evidence,
        body: {
          en: 'The repository includes checks for scene loading, the Lua round trip, URDF profiles, wall dimensions and the head camera. The demo motion has not been validated on hardware.',
          id: 'Repositori memuat pemeriksaan pemuatan arena, bolak-balik Lua, profil URDF, dimensi dinding, dan kamera kepala. Gerakan demo belum divalidasi pada perangkat keras.',
        },
      },
      {
        heading: { en: 'Earlier motion work', id: 'Pekerjaan gerakan sebelumnya' },
        body: {
          en: 'With Barelang FC I contributed to get-up, kicking and diving motions, and to archery motion for FIRA.',
          id: 'Bersama Barelang FC saya berkontribusi pada gerakan bangun, menendang, dan diving, serta gerakan panahan untuk FIRA.',
        },
      },
    ],
    tools: 'Python, PyQt5, MuJoCo, Lua, URDF',
    links: [{ label: source, href: 'https://github.com/AkbarL090/bfc-motion-studio' }],
    image: 'studio/studio.webp',
  },
  {
    slug: 'goalkeeper',
    name: { en: 'Humanoid Goalkeeper Strategy', id: 'Strategi Kiper Humanoid' },
    title: { en: 'When should a goalkeeper move?', id: 'Kapan kiper harus bergerak?' },
    category: { en: 'Humanoid robotics', id: 'Robotika humanoid' },
    summary: {
      en: 'I worked on the decision logic for the Barelang FC goalkeeper. It uses the estimated ball distance and the pan and tilt of the head, with a limit on how far the robot may advance.',
      id: 'Saya mengerjakan logika keputusan kiper Barelang FC. Logika ini memakai perkiraan jarak bola serta sudut pan dan tilt kepala, dengan batas seberapa jauh robot boleh maju.',
    },
    problem: {
      en: 'The ball is visible. The harder question is whether the keeper should leave its position.',
      id: 'Bolanya terlihat. Pertanyaan yang lebih sulit adalah apakah kiper perlu meninggalkan posisinya.',
    },
    contribution: {
      en: 'I worked on the decision logic for the Barelang FC goalkeeper. I used estimated ball distance and the pan and tilt of the head to decide when it should respond.',
      id: 'Saya mengerjakan logika keputusan kiper Barelang FC. Saya memakai perkiraan jarak bola serta sudut pan dan tilt kepala untuk menentukan kapan kiper harus merespons.',
    },
    sections: [
      {
        heading: approach,
        body: {
          en: 'Distance gives the keeper a sense of reach. Head orientation adds the direction of the ball. I combined those cues with a limit on how far the robot could advance.',
          id: 'Jarak memberi kiper gambaran jangkauan. Arah kepala menambahkan arah bola. Saya menggabungkan keduanya dengan batas seberapa jauh robot boleh maju.',
        },
      },
      {
        heading: behavior,
        body: {
          en: 'The keeper can move forward within the allowed range. If it leaves the penalty area, the strategy calls for a retreat.',
          id: 'Kiper dapat maju dalam rentang yang diizinkan. Jika keluar dari area penalti, strategi memintanya mundur.',
        },
      },
      {
        heading: evidence,
        body: {
          en: 'The field recording shows the robot and ball over 35.4 seconds. Synchronized decision logs and save-rate measurements are unavailable.',
          id: 'Rekaman lapangan memperlihatkan robot dan bola selama 35,4 detik. Log keputusan yang sinkron dan pengukuran tingkat penyelamatan tidak tersedia.',
        },
      },
    ],
    tools: '',
    links: [],
    image: 'media/lineup.webp',
  },
  {
    slug: 'robo-soccer-arena',
    name: both('Robo Soccer Arena 3D'),
    title: { en: 'One match, ten robots', id: 'Satu laga, sepuluh robot' },
    category: { en: 'Web development', id: 'Pengembangan web' },
    summary: {
      en: 'A browser game where ten robots play soccer, alone against AI or online with friends. I set the direction, controls and features, tested it on laptop and phone, and used Claude as a coding assistant.',
      id: 'Gim browser tempat sepuluh robot bermain sepak bola, melawan AI atau online bersama teman. Saya menentukan arah, kontrol, dan fitur, mengujinya di laptop dan ponsel, dan memakai Claude sebagai asisten kode.',
    },
    problem: {
      en: 'Ten robots have to decide where to run, when to pass and when to shoot. When people join from other browsers, every screen still has to show the same match.',
      id: 'Sepuluh robot harus memutuskan ke mana berlari, kapan mengoper, dan kapan menembak. Saat pemain lain bergabung dari browser berbeda, semua layar tetap harus menampilkan laga yang sama.',
    },
    contribution: {
      en: 'This is a personal project outside the competition teams. I set the direction, controls and features, tested the game on my laptop and phone, and published it. I used Claude as a coding assistant for the implementation.',
      id: 'Ini proyek pribadi di luar tim lomba. Saya menentukan arah, kontrol, dan fitur, menguji gim di laptop dan ponsel, lalu menerbitkannya. Saya memakai Claude sebagai asisten kode untuk implementasinya.',
    },
    sections: [
      {
        heading: approach,
        body: {
          en: 'Each AI robot scores its options several times a second. It compares shots by the space defenders leave, and passes by lane clearance and forward progress. In online matches one browser runs the simulation. The others predict their own robot, then correct it when the host’s state arrives.',
          id: 'Setiap robot AI menilai pilihannya beberapa kali per detik. Tembakan dibandingkan dari ruang yang ditinggalkan bek, dan operan dari jalur yang terbuka serta kemajuan ke depan. Pada laga online, satu browser menjalankan simulasi. Browser lain memprediksi robotnya sendiri, lalu mengoreksinya saat state dari host tiba.',
        },
      },
      {
        heading: behavior,
        body: {
          en: 'Teams play three against three or five against five in five arenas with different ball physics. AI fills the empty seats and takes over when a player disconnects.',
          id: 'Tim bermain tiga lawan tiga atau lima lawan lima di lima arena dengan fisika bola berbeda. AI mengisi kursi kosong dan mengambil alih saat pemain terputus.',
        },
      },
      {
        heading: evidence,
        body: {
          en: 'In 60 automated AI matches across the five arenas, the ball never left the field. Two browser tabs on one laptop joined the same match through the live server. Play between separate networks has not been measured.',
          id: 'Dalam 60 laga AI otomatis di lima arena, bola tidak pernah keluar lapangan. Dua tab browser di satu laptop bergabung ke laga yang sama lewat server langsung. Permainan antarjaringan berbeda belum diukur.',
        },
      },
    ],
    tools: 'React, Three.js, Firebase',
    links: [
      { label: { en: 'Play in the browser', id: 'Main di browser' }, href: 'https://robo-soccer-arena.web.app' },
      { label: source, href: 'https://github.com/AkbarL090/robo-soccer-arena' },
    ],
    image: 'media/robo-soccer-arena.webp',
  },
  {
    slug: 'localization',
    name: { en: 'Odometry and particle filter localization', id: 'Lokalisasi odometri dan particle filter' },
    title: { en: 'Where am I on the pitch?', id: 'Di mana posisi saya di lapangan?' },
    category: { en: 'Humanoid robotics', id: 'Robotika humanoid' },
    summary: {
      en: 'I researched how a walking robot keeps track of its position on the pitch when small step errors add up.',
      id: 'Saya meneliti cara robot berjalan melacak posisinya di lapangan ketika kesalahan langkah kecil terus bertambah.',
    },
    problem: {
      en: 'A walking robot has to keep track of its position between observations. Small errors in its estimated steps can accumulate.',
      id: 'Robot berjalan harus melacak posisinya di antara pengamatan. Kesalahan kecil pada perkiraan langkahnya dapat menumpuk.',
    },
    contribution: {
      en: 'I researched odometry and particle filtering for humanoid localization.',
      id: 'Saya meneliti odometri dan particle filter untuk lokalisasi humanoid.',
    },
    sections: [
      {
        heading: approach,
        body: {
          en: 'Odometry predicts a change in pose. A particle filter represents several possible poses and uses observations to weight them. Resampling concentrates the estimate around candidates with stronger support.',
          id: 'Odometri memprediksi perubahan pose. Particle filter mewakili beberapa kemungkinan pose dan memberi bobot berdasarkan pengamatan. Resampling memusatkan perkiraan pada kandidat yang lebih didukung.',
        },
      },
      {
        heading: behavior,
        body: {
          en: 'The field visualization lets me inspect candidate positions together. The teaching sequence below shows how uncertainty can grow during prediction and narrow after an observation.',
          id: 'Visualisasi lapangan membantu saya memeriksa kandidat posisi sekaligus. Urutan belajar di bawah menunjukkan ketidakpastian yang melebar saat prediksi dan menyempit setelah pengamatan.',
        },
      },
      {
        heading: evidence,
        body: {
          en: 'A field-view capture documents the localization work. The available material includes neither a ground-truth trajectory nor a localization error measurement.',
          id: 'Tangkapan tampilan lapangan mendokumentasikan pekerjaan ini. Materi yang ada belum memuat lintasan acuan maupun pengukuran kesalahan lokalisasi.',
        },
      },
    ],
    tools: '',
    links: [],
    image: 'media/localization.webp',
  },
  {
    slug: 'surface-inclination',
    name: { en: 'Surface slope from a depth camera', id: 'Kemiringan permukaan dari depth camera' },
    title: { en: 'How steep is the surface?', id: 'Seberapa miring permukaannya?' },
    category: { en: 'Humanoid robotics', id: 'Robotika humanoid' },
    summary: {
      en: 'I worked on a ROS pipeline that thins the point cloud, fits a plane with RANSAC and reads the slope from its normal.',
      id: 'Saya mengerjakan pipeline ROS yang menyaring point cloud, mencocokkan bidang dengan RANSAC, lalu membaca kemiringan dari normalnya.',
    },
    problem: {
      en: 'A depth frame contains many samples, including returns beyond the surface of interest. I wanted to recover the orientation of the dominant plane.',
      id: 'Satu frame kedalaman memuat banyak sampel, termasuk titik di luar permukaan yang dicari. Saya ingin menemukan arah bidang yang dominan.',
    },
    contribution: {
      en: 'I worked on a ROS vision pipeline that estimates surface inclination from a depth-camera point cloud.',
      id: 'Saya mengerjakan pipeline penglihatan ROS yang memperkirakan kemiringan permukaan dari point cloud depth camera.',
    },
    sections: [
      {
        heading: approach,
        body: {
          en: 'I reduced point density with voxel grid downsampling, used 3D RANSAC plane fitting to identify the dominant surface, then used the fitted plane’s normal to calculate inclination.',
          id: 'Saya mengurangi kerapatan titik dengan voxel grid, memakai RANSAC 3D untuk menemukan permukaan dominan, lalu menghitung kemiringan dari normal bidang tersebut.',
        },
      },
      {
        heading: behavior,
        body: {
          en: 'The depth view shows the sensor input. The corresponding visualization displays the fitted surface and a direction vector, making the orientation visible.',
          id: 'Tampilan kedalaman memperlihatkan masukan sensor. Visualisasi pasangannya menampilkan permukaan hasil pencocokan dan vektor arahnya.',
        },
      },
      {
        heading: evidence,
        body: {
          en: 'Both crops come from the same recorded screen. They show one pipeline output. Calibration records, an angle reference dataset and validation errors are unavailable.',
          id: 'Kedua potongan berasal dari rekaman layar yang sama dan menunjukkan satu keluaran pipeline. Catatan kalibrasi, data acuan sudut, dan kesalahan validasi tidak tersedia.',
        },
      },
    ],
    tools: 'ROS, RViz, RANSAC',
    links: [],
    image: 'media/lineup.webp',
  },
  {
    slug: 'smorphi',
    name: { en: 'Smorphi navigation', id: 'Navigasi Smorphi' },
    title: { en: 'Moving through the course', id: 'Bergerak melewati lintasan' },
    category: { en: 'Mobile robotics', id: 'Robot bergerak' },
    summary: {
      en: 'I worked on movement logic with the Polibatam team at RoboRoarZ Singapore 2026. The team placed fifth.',
      id: 'Saya mengerjakan logika gerak bersama tim Polibatam di RoboRoarZ Singapore 2026. Tim meraih peringkat kelima.',
    },
    problem: {
      en: 'During the physical robotics challenge, the Smorphi robot needed movement logic to navigate the course.',
      id: 'Dalam tantangan robot fisik, robot Smorphi memerlukan logika gerak untuk melewati lintasan.',
    },
    contribution: {
      en: 'I worked on movement logic during navigation as part of the Politeknik Negeri Batam team at RoboRoarZ Singapore.',
      id: 'Saya mengerjakan logika gerak saat navigasi sebagai bagian dari tim Politeknik Negeri Batam di RoboRoarZ Singapore.',
    },
    sections: [
      {
        heading: approach,
        body: {
          en: 'My part concerned the commands for robot movement during navigation. The available record does not specify the planner, sensors or control law.',
          id: 'Bagian saya menyangkut perintah gerak robot saat navigasi. Catatan yang ada tidak merinci planner, sensor, atau hukum kendali.',
        },
      },
      {
        heading: evidence,
        body: {
          en: 'The team placed fifth in the Tertiary League Physical Robotics Challenge in 2026. The placement is a competition result shared by the team. A robot run and trajectory log are unavailable.',
          id: 'Tim meraih peringkat kelima di Tertiary League Physical Robotics Challenge 2026. Peringkat ini adalah hasil bersama tim. Rekaman jalannya robot dan log lintasan tidak tersedia.',
        },
      },
    ],
    tools: 'Smorphi',
    links: [{ label: { en: 'Read the Polibatam competition report', id: 'Baca laporan lomba dari Polibatam' }, href: roboRoarZ }],
    image: 'media/singapore.webp',
  },
]

export const project = (slug: Slug) => projects.find((item) => item.slug === slug)!
export const projectPath = (slug: Slug) => `work/${slug}/`
