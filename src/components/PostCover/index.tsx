import type { Tag } from '../../blog/schema';
import { coverArt } from './art';
import CoverSvg from './CoverSvg';

export { TagDot } from './CoverSvg';

interface Props {
  slug: string;
  tags: readonly Tag[];
  className?: string;
}

/** A post's generated cover: generates the art (./art.ts) and draws it. For static pages. */
export default function PostCover({ slug, tags, className }: Props) {
  return <CoverSvg art={coverArt({ slug, tags })} className={className} />;
}
