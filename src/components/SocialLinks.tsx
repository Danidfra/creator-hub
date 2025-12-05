import { 
  Youtube, 
  Instagram, 
  Music, 
  Zap, 
  Globe, 
  Twitter,
  ExternalLink,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { CreatorProfile } from '@/lib/types';

interface SocialLinksProps {
  links: CreatorProfile['socialLinks'];
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  youtube: Youtube,
  instagram: Instagram,
  twitter: Twitter,
  tiktok: Music,
  website: Globe,
  nostr: Zap,
  custom: ExternalLink,
};

export function SocialLinks({ links }: SocialLinksProps) {
  if (!links || links.length === 0) return null;

  return (
    <div className="flex items-center justify-center gap-3 flex-wrap">
      {links.map((link, index) => {
        const Icon = iconMap[link.type] || ExternalLink;
        return (
          <Button
            key={`${link.type}-${index}`}
            variant="outline"
            size="icon"
            className="rounded-full hover:scale-110 hover:bg-primary/10 hover:text-primary hover:border-primary/50 transition-all"
            asChild
          >
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={link.label}
              title={link.label}
            >
              <Icon className="h-5 w-5" />
            </a>
          </Button>
        );
      })}
    </div>
  );
}
