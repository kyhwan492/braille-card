export default async ({ open, check, shot }) => {
  await Promise.all([
    (async () => {
      const pg = await open('index.html');
      await pg.waitForSelector('#card svg');
      check(await pg.locator('#pairs li').count() === 5, '안녕하세요: 글자 5개로 나눔');
      await pg.fill('#text', '김용환');
      check((await pg.locator('#pairs .cells').allTextContents()).join('') === '⠈⠕⠢⠬⠶⠚⠧⠒', '김용환 점자');
      check(await pg.locator('#card circle[r="4.5"]').count() === 22, '점 22개');
      for (const [id, name] of [['#svg', 'braille.svg'], ['#png', 'braille.png']]) {
        const [d] = await Promise.all([pg.waitForEvent('download', { timeout: 8000 }), pg.click(id)]);
        check(d.suggestedFilename() === name, `${name} 저장`);
      }
      check(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth), '폰 가로 넘침 없음');
      await shot(pg, 'phone');
      await pg.fill('#text', '사랑해 😀');
      check((await pg.textContent('#message')).includes('😀') && await pg.isDisabled('#png'), '못 바꾸는 글자 안내');
      await pg.fill('#text', '');
      check((await pg.textContent('#message')).includes('적어'), '빈 입력 안내');
    })(),
    (async () => {
      const q = new URLSearchParams({ text: '그래서 우리는 오늘도 걷는다', paper: '#f4d9e2', ink: '#5a1030', columns: '12', empty: '0' });
      const pg = await open(`index.html#${q}`, { mobile: false });
      await pg.waitForSelector('#card svg');
      check((await pg.locator('#pairs li').first().textContent()).includes('그래서'), '줄여 쓰는 낱말은 통째로');
      check(await pg.locator('#card circle[r="1"]').count() === 0, '빈 점 숨김');
      await shot(pg, 'desktop');
    })(),
    (async () => {
      const pg = await open('index.html#text=%3Cimg%20src%3Dx%20onerror%3Dwindow.x%3D1%3E&ink=%22%3E%3Cimg%20src%3Dx%20onerror%3Dwindow.x%3D1%3E');
      await pg.waitForTimeout(2500);
      check(await pg.evaluate(() => !window.x && !document.querySelector('img')), '링크로 마크업을 넣을 수 없음');
    })(),
  ]);
};
