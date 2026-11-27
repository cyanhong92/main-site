// Texts 목록을 언어별로 정리해서 돌려주는 함수
// 폴더 이름이 주소가 됨: src/content/texts/some-interview/ → /texts/some-interview
// 목록은 게재일(date) 최신순으로 한 줄로 쭉 나오고, 분류는 태그로만 붙음
import { getCollection } from 'astro:content';

// 태그 이름. 새 태그를 만들려면 여기와 content.config.ts의 category 목록에 같이 추가
export const TEXT_TAGS = {
  interview: { ko: '인터뷰', en: 'Interview' },
  article: { ko: '아티클', en: 'Article' },
  paper: { ko: '논문', en: 'Paper' },
  review: { ko: '비평', en: 'Critique' },
  video: { ko: '영상', en: 'Video' }, // video 주소가 있으면 자동으로 붙음
};

export async function getTexts(lang = 'ko') {
  const all = await getCollection('texts');
  const bySlug = {};
  for (const entry of all) {
    const [slug, file] = entry.id.split('/');
    bySlug[slug] ??= {};
    bySlug[slug][file] = entry;
  }

  return Object.entries(bySlug)
    .filter(([, files]) => files.ko && !files.ko.data.draft)
    .map(([slug, files]) => {
      const meta = files.ko.data; // 날짜·태그·링크·영상·이미지는 ko.md에서 가져옴
      const entry = files[lang] ?? files.ko; // 영문 파일이 없으면 한글로
      const tags = [meta.category, meta.video && 'video'].filter(Boolean).map((k) => TEXT_TAGS[k][lang]);
      const author = entry.data.author ?? meta.author ?? '';
      // 실린 곳 앞에 글쓴이: '글 김○○ · 매체 이름' / 'Text by … · Publication'
      const byline = author ? (lang === 'en' ? `Text by ${author}` : `글 ${author}`) : '';
      const publication = entry.data.source ?? meta.source ?? ''; // 목록에는 실린 곳만
      const source = [byline, publication].filter(Boolean).join(' · '); // 상세에는 글쓴이까지
      const date = meta.date ? formatDate(meta.date) : '';
      return {
        slug,
        title: entry.data.title,
        date,
        time: meta.date ? meta.date.getTime() : 0,
        tags,
        source,
        publication,
        link: meta.link,
        video: meta.video,
        cover: meta.cover,
        order: meta.order ?? 999,
        // 상세에 보이는 줄: '2026.11.27 · 매체 이름'
        meta: [date, source].filter(Boolean).join(' · '),
        entry,
      };
    })
    .sort((a, b) => b.time - a.time || a.order - b.order || a.slug.localeCompare(b.slug));
}

// 2026-11-27 → 2026.11.27
function formatDate(d) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}.${p(d.getUTCMonth() + 1)}.${p(d.getUTCDate())}`;
}

// 영상 주소 → 페이지에 넣을 수 있는 재생기 주소 (YouTube·Vimeo)
export function embedUrl(url) {
  if (!url) return null;
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([\w-]{11})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vm = url.match(/vimeo\.com\/(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  return null;
}
