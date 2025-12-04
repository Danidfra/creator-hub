import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { WorkCard } from '@/components/WorkCard';
import { UpdateCard } from '@/components/UpdateCard';
import { CreativeLabCard } from '@/components/CreativeLabCard';
import { SocialLinks } from '@/components/SocialLinks';
import { useHomeData } from '@/hooks/useHomeData';
import {
  ArrowRight,
  MessageCircle,
  HelpCircle,
  Heart,
  BarChart3,
  Sparkles,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { mockProfile } from '@/lib/mockData';

export function Home() {
  const {
    isLoading,
    isError,
    error,
    profile, // This is ALWAYS the app creator's profile (CREATOR_PUBKEY), never the logged-in user
    featuredWorks,
    latestWorks,
    latestUpdates,
    creativeLabHighlights,
    moodboardPreview,
    gearHighlights,
    fanhubPreview,
    refresh,
  } = useHomeData();

  // Use creator profile from Nostr or fallback to mock data
  // IMPORTANT: This is ALWAYS the app creator, never the logged-in user
  const creatorProfile = profile || mockProfile;

  // Error state
  if (isError) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-destructive">
          <CardContent className="p-6 space-y-4 text-center">
            <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
            <div className="space-y-2">
              <h2 className="text-xl font-bold">Failed to Load Data</h2>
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
      {/* Hero Section - FULL SCREEN - ALWAYS shows app creator (CREATOR_PUBKEY), never logged-in user */}
      <section className="relative overflow-hidden min-h-screen flex items-center">
        {/* Animated Background */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-accent/10 to-background" />
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary/30 rounded-full blur-[120px] animate-pulse" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/20 rounded-full blur-[120px] animate-pulse delay-1000" />
          {/* Noise texture overlay */}
          <div className="absolute inset-0 opacity-[0.015] bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMzAwIj48ZmlsdGVyIGlkPSJhIj48ZmVUdXJidWxlbmNlIGJhc2VGcmVxdWVuY3k9Ii43NSIgc3RpdGNoVGlsZXM9InN0aXRjaCIgdHlwZT0iZnJhY3RhbE5vaXNlIi8+PGZlQ29sb3JNYXRyaXggdHlwZT0ic2F0dXJhdGUiIHZhbHVlcz0iMCIvPjwvZmlsdGVyPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbHRlcj0idXJsKCNhKSIvPjwvc3ZnPg==')]" />
        </div>

        <div className="container mx-auto px-4 py-20 md:py-32 w-full">
          <div className="flex flex-col items-center text-center space-y-8 max-w-4xl mx-auto">
            {/* Avatar with glow - ALWAYS app creator */}
            <div className="relative group">
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary via-accent to-primary blur-2xl opacity-50 group-hover:opacity-75 transition-opacity animate-pulse" />
              {isLoading && !creatorProfile.avatar ? (
                <Skeleton className="relative w-32 h-32 md:w-40 md:h-40 rounded-full" />
              ) : (
                <div className="relative w-32 h-32 md:w-40 md:h-40 rounded-full overflow-hidden border-4 border-primary/30 shadow-2xl shadow-primary/20">
                  <img
                    src={creatorProfile.avatar}
                    alt={creatorProfile.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>

            {/* Name and tagline - ALWAYS app creator */}
            <div className="space-y-4">
              {isLoading && !creatorProfile.name ? (
                <Skeleton className="h-16 w-64 mx-auto" />
              ) : (
                <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
                  <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-gradient">
                    {creatorProfile.name}
                  </span>
                </h1>
              )}
              {isLoading && !creatorProfile.tagline ? (
                <Skeleton className="h-8 w-96 mx-auto" />
              ) : (
                <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl">
                  {creatorProfile.tagline}
                </p>
              )}
            </div>

            {/* Role badges - ALWAYS app creator */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {isLoading && creatorProfile.roles.length === 0 ? (
                <>
                  <Skeleton className="h-8 w-24" />
                  <Skeleton className="h-8 w-28" />
                  <Skeleton className="h-8 w-32" />
                </>
              ) : (
                creatorProfile.roles.map((role) => (
                  <Badge
                    key={role}
                    variant="secondary"
                    className="px-4 py-1.5 text-sm font-medium"
                  >
                    {role}
                  </Badge>
                ))
              )}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
              <Button size="lg" className="group" asChild>
                <Link to="/works">
                  Explore Works
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="group" asChild>
                <Link to="/creative-lab">
                  <Sparkles className="mr-2 h-4 w-4 transition-transform group-hover:rotate-12" />
                  Creative Lab
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/about">Get in Touch</Link>
              </Button>
            </div>

            {/* Social Links - ALWAYS app creator */}
            {creatorProfile.socialLinks.length > 0 && (
              <div className="pt-6">
                <SocialLinks links={creatorProfile.socialLinks} />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Featured Works */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="space-y-8">
          <div className="text-center space-y-3">
            <h2 className="text-3xl md:text-4xl font-bold">Featured Works</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Handpicked highlights from my creative journey
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoading && featuredWorks.length === 0 ? (
              <>
                {[1, 2, 3].map((i) => (
                  <Card key={i} className="overflow-hidden">
                    <Skeleton className="aspect-square w-full" />
                    <CardContent className="p-6 space-y-3">
                      <Skeleton className="h-6 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-full" />
                      <div className="flex gap-2 pt-2">
                        <Skeleton className="h-6 w-16" />
                        <Skeleton className="h-6 w-20" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </>
            ) : featuredWorks.length > 0 ? (
              featuredWorks.map((work) => (
                <WorkCard key={work.id} work={work} featured />
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <p className="text-muted-foreground">No featured works yet</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Latest Works */}
      <section className="container mx-auto px-4 py-16 md:py-24 bg-muted/30 -mx-4 px-4">
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <h2 className="text-3xl md:text-4xl font-bold">Latest Content</h2>
              <p className="text-muted-foreground">Fresh releases and recent projects</p>
            </div>
            <Button variant="ghost" className="group" asChild>
              <Link to="/works">
                View All
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoading && latestWorks.length === 0 ? (
              <>
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Card key={i} className="overflow-hidden">
                    <Skeleton className="aspect-square w-full" />
                    <CardContent className="p-4 space-y-2">
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                      <div className="flex gap-2 pt-2">
                        <Skeleton className="h-5 w-14" />
                        <Skeleton className="h-5 w-16" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </>
            ) : latestWorks.length > 0 ? (
              latestWorks.map((work) => (
                <WorkCard key={work.id} work={work} />
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <p className="text-muted-foreground">No works available yet</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* News & Updates */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <h2 className="text-3xl md:text-4xl font-bold">News & Updates</h2>
              <p className="text-muted-foreground">Stay in the loop with the latest news</p>
            </div>
            <Button variant="ghost" className="group" asChild>
              <Link to="/updates">
                See All
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {isLoading && latestUpdates.length === 0 ? (
              <>
                {[1, 2, 3].map((i) => (
                  <Card key={i}>
                    <CardContent className="p-5 space-y-3">
                      <div className="flex justify-between">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-5 w-16" />
                      </div>
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-4/5" />
                    </CardContent>
                  </Card>
                ))}
              </>
            ) : latestUpdates.length > 0 ? (
              latestUpdates.slice(0, 3).map((update) => (
                <UpdateCard key={update.id} update={update} />
              ))
            ) : (
              <div className="col-span-full text-center py-8">
                <p className="text-muted-foreground">No updates yet</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* From the Creative Lab */}
      <section className="container mx-auto px-4 py-16 md:py-24 bg-muted/30 -mx-4 px-4">
        <div className="space-y-8">
          <div className="text-center space-y-3">
            <h2 className="text-3xl md:text-4xl font-bold">From the Creative Lab</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              A glimpse into my creative process, ideas, and inspirations
            </p>
          </div>

          {/* Lyrics & Text Snippets */}
          <div className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-accent" />
              Lyrics & Writings
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {isLoading && creativeLabHighlights.length === 0 ? (
                <>
                  {[1, 2, 3].map((i) => (
                    <Card key={i}>
                      <CardContent className="p-5 space-y-3">
                        <div className="flex gap-3">
                          <Skeleton className="h-10 w-10 rounded-lg" />
                          <div className="flex-1 space-y-2">
                            <Skeleton className="h-4 w-3/4" />
                            <Skeleton className="h-3 w-1/2" />
                          </div>
                        </div>
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-2/3" />
                      </CardContent>
                    </Card>
                  ))}
                </>
              ) : creativeLabHighlights.length > 0 ? (
                creativeLabHighlights.map((item) => (
                  <CreativeLabCard key={item.id} item={item} />
                ))
              ) : (
                <div className="col-span-full text-center py-8">
                  <p className="text-muted-foreground">No creative lab items yet</p>
                </div>
              )}
            </div>
          </div>

          {/* Moodboard Preview */}
          <div className="space-y-4">
            <h3 className="text-xl font-semibold">Visual Inspiration</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {isLoading && moodboardPreview.length === 0 ? (
                <>
                  {[1, 2, 3].map((i) => (
                    <Card key={i} className="overflow-hidden">
                      <Skeleton className="aspect-square w-full" />
                    </Card>
                  ))}
                </>
              ) : moodboardPreview.length > 0 ? (
                moodboardPreview.flatMap((board) =>
                  board.images.slice(0, 3).map((img, idx) => (
                    <Card
                      key={`${board.id}-${idx}`}
                      className="group overflow-hidden hover:shadow-lg transition-all"
                    >
                      <div className="aspect-square overflow-hidden">
                        <img
                          src={img.url}
                          alt={img.label || board.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      </div>
                    </Card>
                  ))
                ).slice(0, 3)
              ) : (
                <div className="col-span-full text-center py-8">
                  <p className="text-muted-foreground">No moodboard images yet</p>
                </div>
              )}
            </div>
          </div>

          {/* Gear Highlight */}
          <div className="space-y-4">
            <h3 className="text-xl font-semibold">Tools of the Trade</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {isLoading && gearHighlights.length === 0 ? (
                <>
                  {[1, 2, 3].map((i) => (
                    <Card key={i}>
                      <CardContent className="p-5 space-y-2">
                        <Skeleton className="h-5 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-4/5" />
                      </CardContent>
                    </Card>
                  ))}
                </>
              ) : gearHighlights.length > 0 ? (
                gearHighlights.map((gear) => (
                  <Card key={gear.id} className="group hover:shadow-lg transition-all">
                    <CardContent className="p-5">
                      <div className="space-y-2">
                        <div>
                          <h4 className="font-semibold group-hover:text-primary transition-colors">
                            {gear.name}
                          </h4>
                          <p className="text-sm text-muted-foreground">{gear.category}</p>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {gear.description}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="col-span-full text-center py-8">
                  <p className="text-muted-foreground">No gear items yet</p>
                </div>
              )}
            </div>
          </div>

          <div className="text-center pt-4">
            <Button variant="outline" size="lg" asChild>
              <Link to="/creative-lab">
                Explore the Full Lab
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* FanHub Preview */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="space-y-8">
          <div className="text-center space-y-3">
            <h2 className="text-3xl md:text-4xl font-bold">From the FanHub</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Your questions, messages, and voices matter
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Latest Q&A */}
            <Card className="border-2 hover:border-primary/30 transition-all">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-2 text-primary">
                  <HelpCircle className="h-5 w-5" />
                  <h3 className="font-semibold">Latest Q&A</h3>
                </div>
                {isLoading && !fanhubPreview.latestQuestion ? (
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                ) : fanhubPreview.latestQuestion ? (
                  <div className="space-y-2">
                    <p className="font-medium text-sm">{fanhubPreview.latestQuestion.question}</p>
                    {fanhubPreview.latestQuestion.answer && (
                      <p className="text-sm text-muted-foreground italic line-clamp-3">
                        "{fanhubPreview.latestQuestion.answer}"
                      </p>
                    )}
                    {fanhubPreview.latestQuestion.askedBy && (
                      <p className="text-xs text-muted-foreground">
                        Asked by {fanhubPreview.latestQuestion.askedBy}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No questions yet</p>
                )}
              </CardContent>
            </Card>

            {/* Latest Fan Message */}
            <Card className="border-2 hover:border-accent/30 transition-all">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-2 text-accent">
                  <Heart className="h-5 w-5" />
                  <h3 className="font-semibold">Fan Messages</h3>
                </div>
                {isLoading && !fanhubPreview.latestFanMessage ? (
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-4/5" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                ) : fanhubPreview.latestFanMessage ? (
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground line-clamp-4">
                      "{fanhubPreview.latestFanMessage.content}"
                    </p>
                    {fanhubPreview.latestFanMessage.from && (
                      <p className="text-xs text-muted-foreground">
                        — {fanhubPreview.latestFanMessage.from}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No messages yet</p>
                )}
              </CardContent>
            </Card>

            {/* Active Poll */}
            <Card className="border-2 hover:border-primary/30 transition-all">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-2 text-primary">
                  <BarChart3 className="h-5 w-5" />
                  <h3 className="font-semibold">Active Poll</h3>
                </div>
                {isLoading && !fanhubPreview.activePoll ? (
                  <div className="space-y-3">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                ) : fanhubPreview.activePoll ? (
                  <div className="space-y-3">
                    <p className="font-medium text-sm">{fanhubPreview.activePoll.question}</p>
                    <div className="space-y-2">
                      {fanhubPreview.activePoll.options.slice(0, 3).map((option) => {
                        const percentage = fanhubPreview.activePoll!.totalVotes > 0
                          ? ((option.votes / fanhubPreview.activePoll!.totalVotes) * 100).toFixed(0)
                          : '0';
                        return (
                          <div key={option.key} className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span className="line-clamp-1">{option.label}</span>
                              <span className="text-muted-foreground">{percentage}%</span>
                            </div>
                            <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                              <div
                                className="h-full bg-primary transition-all"
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {fanhubPreview.activePoll.totalVotes} total votes
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No active polls</p>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="text-center pt-4">
            <Button size="lg" asChild>
              <Link to="/fanhub">
                <MessageCircle className="mr-2 h-4 w-4" />
                Go to FanHub
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
