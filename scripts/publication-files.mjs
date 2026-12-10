export const excluded = new Set([
  'assets/NotoSansJP.ttf', 'assets/generate_materials.py',
  'assets/limestone-real-v96.webp', 'assets/limestone.jpg',
  'assets/slate-real-v96.webp', 'assets/stone-height.png'
]);
export const omit = name => name === 'src' || name.startsWith('src/') || excluded.has(name);
