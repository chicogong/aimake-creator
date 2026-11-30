import fs from 'node:fs/promises';
import path from 'node:path';
import { parseDeckMarkdown } from '../renderer/deck-parser.js';

import { CURATED_TECH_SAMPLES, type NewsTopic, type SampleLocale } from '../samples/catalog.js';

export interface FeaturedWork {
  key: string;
  title: string;
  markdown: string;
  template: string;
  aspect: string;
  pages: number;
  coverUrl: string;
  secondaryCoverUrl?: string;
  thumbnailUrl: string;
  format: 'cards' | 'presentation';
  news?: NewsTopic;
  description: Record<SampleLocale, string>;
}

export function featuredWorkUrl(work: FeaturedWork): string {
  const query = new URLSearchParams({
    sample: work.key,
    template: work.template,
    aspect: work.aspect,
  });
  return '/playground/?' + query.toString();
}

export async function buildFeaturedWorks(packageRoot: string, outDir: string): Promise<FeaturedWork[]> {
  const entries = await Promise.all(CURATED_TECH_SAMPLES.map(async (work): Promise<FeaturedWork | null> => {
    const example = path.join(packageRoot, 'examples', work.folder);
    const deckPath = path.join(example, work.deck);
    const photoPath = work.photo ? path.join(example, 'assets', work.photo) : undefined;
    const coverPath = path.join(packageRoot, 'assets', 'brand', work.cover);
    let markdown: string;
    try {
      [markdown] = await Promise.all([
        fs.readFile(deckPath, 'utf8'),
        ...(photoPath ? [fs.access(photoPath)] : []),
        fs.access(coverPath),
        ...(work.secondaryCover ? [fs.access(path.join(packageRoot, 'assets', 'brand', work.secondaryCover))] : []),
      ]);
    } catch (error) {
      // The npm tarball can build without the repository's sample gallery.
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
      throw error;
    }

    const coverUrl = '/brand/' + work.cover;
    let thumbnailUrl = coverUrl;
    if (photoPath && work.photo) {
      const previewDir = path.join(outDir, 'samples', work.folder);
      await fs.mkdir(previewDir, { recursive: true });
      await fs.copyFile(photoPath, path.join(previewDir, work.photo));
      thumbnailUrl = '/samples/' + work.folder + '/' + work.photo;
      markdown = markdown.replaceAll('./assets/' + work.photo, thumbnailUrl);
    }
    if (work.notes) {
      const notesUrl = 'https://github.com/chicogong/aimake-creator/blob/main/examples/' + work.folder + '/sources/' + work.notes;
      markdown = markdown.replaceAll('cite: sources/' + work.notes, 'cite: ' + notesUrl);
    }
    const doc = parseDeckMarkdown(markdown, deckPath);
    return {
      key: work.key,
      title: doc.frontmatter.title,
      markdown,
      template: doc.frontmatter.template,
      aspect: doc.frontmatter.aspect,
      pages: doc.slides.length,
      coverUrl,
      secondaryCoverUrl: work.secondaryCover ? '/brand/' + work.secondaryCover : undefined,
      thumbnailUrl,
      format: work.format,
      news: work.news,
      description: work.description,
    };
  }));
  return entries.filter((entry): entry is FeaturedWork => entry !== null);
}
