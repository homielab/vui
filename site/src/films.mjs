// The films on YouTube, and the pages each one is on. src/components/Film.astro shows them,
// src/route-data.ts describes them to search engines, src/llms-render.ts links to them.
export const FILMS = {
  fonts: {
    id: 'ATrviVbe7Ik',
    seconds: 73,
    uploaded: '2027-01-01',
    pages: ['fonts'],
    poster: { vi: '/video/fonts-poster.webp', en: '/video/fonts-poster.webp' },
    vi: [
      'Phim giới thiệu bộ font Vietnam UI',
      'Một dấu sắc rơi khỏi chữ Má, rồi dẫn qua ba font Sans, Mono và Serif. Có nhạc, không lời đọc.'
    ],
    en: [
      'Film: the Vietnam UI fonts',
      'An acute accent falls off a word and leads through the three fonts: Sans, Mono and Serif. Captions in Vietnamese, music, no speech.'
    ]
  },
  sign: {
    id: 'P5RWyw4mImA',
    seconds: 51,
    uploaded: '2027-01-02',
    pages: ['vietnam-ui-sign'],
    poster: { vi: '/video/sign-poster.webp', en: '/video/sign-poster.webp' },
    vi: [
      'Phim giới thiệu font Vietnam UI Sign',
      'Từ góc phố Hàng Bạc tới 36 phố Hàng: tên phố có dài có ngắn, tấm biển thì không, nên chữ kéo rộng hẹp cho vừa. Có nhạc, không lời đọc.'
    ],
    en: [
      'Film: the Vietnam UI Sign font',
      'From a corner of Hàng Bạc street to the 36 streets of Hanoi: names are long or short, the sign is not, so the letters stretch to fit. Captions in Vietnamese, music, no speech.'
    ]
  },
  icon: {
    id: 'gnX0zIQI54c',
    seconds: 51,
    uploaded: '2027-01-01',
    pages: ['components/icon', 'components/vn-icon'],
    poster: { vi: '/banners/icon-vi.webp', en: '/banners/icon-en.webp' },
    vi: [
      'Phim giới thiệu Icon Vietnam UI',
      'Nét vẽ đi theo ảnh thật rồi tách ra thành icon: cà phê phin, xe máy, ghe, bánh chưng, Chùa Một Cột. Có nhạc, không lời đọc.'
    ],
    en: [
      'Film: Vietnam UI Icons',
      'Lines drawn over real photos lift off and become icons: phin coffee, a motorbike, a boat, bánh chưng, the One Pillar Pagoda. Captions in Vietnamese, music, no speech.'
    ]
  }
}

export const watchUrl = (id) => `https://www.youtube.com/watch?v=${id}`
export const embedUrl = (id) => `https://www.youtube-nocookie.com/embed/${id}`

/** VideoObject (schema.org) of the film on a page, if it has one. */
export function filmLd(entry, lang, site) {
  const film = Object.values(FILMS).find(({ pages }) =>
    pages.includes(entry.replace(/^en\//, ''))
  )
  if (!film) return []
  const l = lang === 'en' ? 'en' : 'vi'
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'VideoObject',
      name: film[l][0],
      description: film[l][1],
      thumbnailUrl: new URL(film.poster[l], site).href,
      uploadDate: `${film.uploaded}T00:00:00+07:00`,
      duration: `PT${film.seconds}S`,
      embedUrl: embedUrl(film.id),
      inLanguage: 'vi'
    }
  ]
}
