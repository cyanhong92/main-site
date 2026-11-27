// 목록 항목을 살짝 기울이는 각도 (Projects 썸네일, Texts 제목이 같이 씀)
// 폴더 이름(slug)으로 -3°~3° 사이 값을 계산 → 항목마다 늘 같은 각도, 따로 적을 것 없음
export function tilt(slug) {
  let h = 0;
  for (const ch of slug) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return Number(((h % 61) / 10 - 3).toFixed(1));
}

// 목록 순서대로 보면서 같은 방향이 3개 연속이 되면 그 항목의 방향만 뒤집음 (각도 크기는 그대로)
// → 항목을 새로 넣으면 그 뒤 몇 개의 방향이 바뀔 수 있음
export function tiltList(slugs) {
  const tilts = [];
  for (const slug of slugs) {
    let t = tilt(slug);
    const [a, b] = tilts.slice(-2);
    if (a !== undefined && Math.sign(a) === Math.sign(b) && Math.sign(b) === Math.sign(t)) t = -t;
    tilts.push(t);
  }
  return tilts;
}
