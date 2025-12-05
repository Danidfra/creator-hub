import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { SocialLinks } from '@/components/SocialLinks';
import { useHomeData } from '@/hooks/useHomeData';
import { Calendar, AlertCircle, RefreshCw, ExternalLink } from 'lucide-react';

export function About() {
  const { isLoading, isError, error, profile, refresh } = useHomeData();

  // Error state
  if (isError) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-destructive">
          <CardContent className="p-6 space-y-4 text-center">
            <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
            <div className="space-y-2">
              <h2 className="text-xl font-bold">Failed to Load Profile</h2>
              <p className="text-sm text-muted-foreground">
                {error?.message || 'Could not connect to Nostr relays'}
              </p>
            </div>
            <Button onClick={refresh} className="w-full">
              <RefreshCw className="mr-2 h-4 w-4" />
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-12 md:py-20">
        <div className="max-w-4xl mx-auto space-y-12">
          {/* Header */}
          <div className="text-center space-y-4">
            <h1 className="text-4xl md:text-5xl font-bold">About</h1>
            {isLoading || !profile ? (
              <Skeleton className="h-7 w-64 mx-auto" />
            ) : (
              <p className="text-xl text-muted-foreground">
                {profile.tagline}
              </p>
            )}
          </div>

          {/* Profile Section */}
          <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-1">
              <div className="relative group">
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary via-accent to-primary blur-xl opacity-30 group-hover:opacity-50 transition-opacity" />
                {isLoading || !profile?.avatar ? (
                  <Skeleton className="relative aspect-square rounded-2xl" />
                ) : (
                  <div className="relative aspect-square rounded-2xl overflow-hidden border-4 border-primary/20">
                    <img
                      src={profile.avatar}
                      alt={profile.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="md:col-span-2 space-y-6">
              <div>
                {isLoading || !profile ? (
                  <>
                    <Skeleton className="h-9 w-48 mb-2" />
                    <div className="flex flex-wrap gap-2 mb-4">
                      <Skeleton className="h-6 w-20" />
                      <Skeleton className="h-6 w-24" />
                      <Skeleton className="h-6 w-28" />
                    </div>
                    <Skeleton className="h-4 w-full mb-2" />
                    <Skeleton className="h-4 w-full mb-2" />
                    <Skeleton className="h-4 w-3/4" />
                  </>
                ) : (
                  <>
                    <h2 className="text-3xl font-bold mb-2">{profile.name}</h2>
                    {profile.roles && profile.roles.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {profile.roles.map((role) => (
                          <Badge key={role} variant="secondary">
                            {role}
                          </Badge>
                        ))}
                      </div>
                    )}
                    {profile.bio ? (
                      <p className="text-lg text-muted-foreground leading-relaxed whitespace-pre-wrap">
                        {profile.bio}
                      </p>
                    ) : (
                      <p className="text-muted-foreground italic">
                        No bio available yet
                      </p>
                    )}
                  </>
                )}
              </div>

              {/* Social Links Section */}
              {!isLoading && profile?.socialLinks && profile.socialLinks.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3">Connect</h3>
                  <SocialLinks links={profile.socialLinks} />
                  
                  {/* Additional fields as text links */}
                  <div className="mt-4 space-y-2">
                    {profile.socialLinks.map((link, index) => (
                      <div key={`text-${index}`} className="flex items-center gap-2 text-sm">
                        <ExternalLink className="h-3 w-3 text-muted-foreground" />
                        <a 
                          href={link.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-muted-foreground hover:text-primary transition-colors underline"
                        >
                          {link.label}
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Timeline */}
          {!isLoading && profile?.timeline && profile.timeline.length > 0 && (
            <div className="space-y-6">
              <h2 className="text-3xl font-bold text-center">Journey Timeline</h2>
              <div className="space-y-4">
                {profile.timeline.map((milestone) => (
                  <Card
                    key={milestone.id}
                    className="hover:shadow-lg hover:border-primary/30 transition-all"
                  >
                    <CardContent className="p-6">
                      <div className="flex gap-6">
                        <div className="flex items-center gap-2 text-primary shrink-0">
                          <Calendar className="h-5 w-5" />
                          <span className="font-bold text-lg">{milestone.year}</span>
                        </div>
                        <div className="space-y-1">
                          <h3 className="font-bold text-lg">{milestone.title}</h3>
                          {milestone.description && (
                            <p className="text-muted-foreground">{milestone.description}</p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Empty state for timeline */}
          {!isLoading && (!profile?.timeline || profile.timeline.length === 0) && (
            <div className="text-center py-8">
              <Card className="border-dashed">
                <CardContent className="py-12 px-8">
                  <p className="text-muted-foreground">
                    No timeline events yet
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
