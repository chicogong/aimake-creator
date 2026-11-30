export type SampleLocale = 'zh' | 'en' | 'ja' | 'ko';

export interface CuratedTechSample {
  key: string;
  folder: string;
  deck: string;
  cover: string;
  secondaryCover?: string;
  photo?: string;
  notes?: string;
  format: 'cards' | 'presentation';
  description: Record<SampleLocale, string>;
}

export const CURATED_TECH_SAMPLES: readonly CuratedTechSample[] = [
  {
    key: 'bonsai_27b',
    folder: 'news-bonsai-27b',
    deck: 'xiaohongshu.deck.md',
    cover: 'showcase/bonsai-27b.webp',
    secondaryCover: 'showcase/bonsai-benchmarks.webp',
    photo: 'compression.jpg',
    notes: 'fact-check.md',
    format: 'cards',
    description: {
      zh: '从模型卡拆出文件体积、评测口径和本地试跑前的准备。',
      en: 'A model-release explainer that compares file size, benchmarks, and setup.',
      ja: 'モデルのファイル容量、評価条件、ローカル実行前の確認点を整理。',
      ko: '모델 파일 크기, 벤치마크 조건, 로컬 실행 준비를 정리한 카드.',
    },
  },
  {
    key: 'safe_ai_edit',
    folder: 'creative-tech',
    deck: 'safe-ai-edit.deck.md',
    cover: 'showcase/safe-ai-edit.webp',
    format: 'presentation',
    description: {
      zh: '让 AI 缩短一行标题。确认差异，再写入原稿，必要时还原。',
      en: 'Shorten one headline, review the changes, then apply or undo the edit.',
      ja: '見出しを1行短くして変更差分を確認し、適用や復元を試します。',
      ko: '제목 한 줄을 줄이고 변경점을 검토한 후 적용하거나 되돌립니다.',
    },
  },
  {
    key: 'raster_export',
    folder: 'creative-tech',
    deck: 'raster-export.deck.md',
    cover: 'showcase/raster-export.webp',
    format: 'cards',
    description: {
      zh: '用同一张图卡比较 1× 和 2×，看清输出像素、文件大小和使用场景。',
      en: 'Export the same card at 1× and 2× to compare pixels, file size, and use cases.',
      ja: '同じカードを1×と2×で書き出し、画素数とファイルサイズを比較。',
      ko: '같은 카드를 1×와 2×로 내보내 픽셀 수와 파일 크기를 비교합니다.',
    },
  },
];
