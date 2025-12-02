import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { WorkCard } from '@/components/WorkCard';
import { UpdateCard } from '@/components/UpdateCard';
import { CreativeLabCard } from '@/components/CreativeLabCard';
import { SocialLinks } from '@/components/SocialLinks';
import {
  ArrowRight,
  MessageCircle,
  HelpCircle,
  Heart,
  BarChart3,
  Sparkles,
} from 'lucide-react';
import {
  mockProfile,
  mockFeaturedWorks,
  mockLatestWorks,
  mockUpdates,
  mockCreativeLabHighlights,
  mockMoodboard,
  mockGear,
  mockLatestQuestion,
  mockLatestFanMessage,
  mockActivePoll,
} from '@/lib/mockData';

export function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-accent/10 to-background" />
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary/30 rounded-full blur-[120px] animate-pulse" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/20 rounded-full blur-[120px] animate-pulse delay-1000" />
          {/* Noise texture overlay */}
          <div className="absolute inset-0 opacity-[0.015] bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMzAwIj48ZmlsdGVyIGlkPSJhIj48ZmVUdXJidWxlbmNlIGJhc2VGcmVxdWVuY3k9Ii43NSIgc3RpdGNoVGlsZXM9InN0aXRjaCIgdHlwZT0iZnJhY3RhbE5vaXNlIi8+PGZlQ29sb3JNYXRyaXggdHlwZT0ic2F0dXJhdGUiIHZhbHVlcz0iMCIvPjwvZmlsdGVyPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbHRlcj0idXJsKCNhKSIvPjwvc3ZnPg==')]" />
        </div>

        <div className="container mx-auto px-4 py-20 md:py-32">
          <div className="flex flex-col items-center text-center space-y-8 max-w-4xl mx-auto">
            {/* Avatar with glow */}
            <div className="relative group">
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary via-accent to-primary blur-2xl opacity-50 group-hover:opacity-75 transition-opacity animate-pulse" />
              <div className="relative w-32 h-32 md:w-40 md:h-40 rounded-full overflow-hidden border-4 border-primary/30 shadow-2xl shadow-primary/20">
                <img
                  src={mockProfile.avatar}
                  alt={mockProfile.name}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Name and tagline */}
            <div className="space-y-4">
              <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
                <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-gradient">
                  {mockProfile.name}
                </span>
              </h1>
              <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl">
                {mockProfile.tagline}
              </p>
            </div>

            {/* Role badges */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {mockProfile.roles.map((role) => (
                <Badge
                  key={role}
                  variant="secondary"
                  className="px-4 py-1.5 text-sm font-medium"
                >
                  {role}
                </Badge>
              ))}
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

            {/* Social Links */}
            <div className="pt-6">
              <SocialLinks links={mockProfile.socialLinks} />
            </div>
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
            {mockFeaturedWorks.map((work) => (
              <WorkCard key={work.id} work={work} featured />
            ))}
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
            {mockLatestWorks.slice(0, 6).map((work) => (
              <WorkCard key={work.id} work={work} />
            ))}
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
            {mockUpdates.slice(0, 3).map((update) => (
              <UpdateCard key={update.id} update={update} />
            ))}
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
              {mockCreativeLabHighlights.map((item) => (
                <CreativeLabCard key={item.id} item={item} />
              ))}
            </div>
          </div>

          {/* Moodboard Preview */}
          <div className="space-y-4">
            <h3 className="text-xl font-semibold">Visual Inspiration</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {mockMoodboard.map((item) => (
                <Card
                  key={item.id}
                  className="group overflow-hidden hover:shadow-lg transition-all"
                >
                  <div className="aspect-square overflow-hidden">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Gear Highlight */}
          <div className="space-y-4">
            <h3 className="text-xl font-semibold">Tools of the Trade</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {mockGear.map((gear) => (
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
              ))}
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
                <div className="space-y-2">
                  <p className="font-medium text-sm">{mockLatestQuestion.question}</p>
                  <p className="text-sm text-muted-foreground italic line-clamp-3">
                    "{mockLatestQuestion.answer}"
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Asked by {mockLatestQuestion.askedBy}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Latest Fan Message */}
            <Card className="border-2 hover:border-accent/30 transition-all">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-2 text-accent">
                  <Heart className="h-5 w-5" />
                  <h3 className="font-semibold">Fan Messages</h3>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground line-clamp-4">
                    "{mockLatestFanMessage.message}"
                  </p>
                  <p className="text-xs text-muted-foreground">
                    — {mockLatestFanMessage.from}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Active Poll */}
            <Card className="border-2 hover:border-primary/30 transition-all">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-2 text-primary">
                  <BarChart3 className="h-5 w-5" />
                  <h3 className="font-semibold">Active Poll</h3>
                </div>
                <div className="space-y-3">
                  <p className="font-medium text-sm">{mockActivePoll.question}</p>
                  <div className="space-y-2">
                    {mockActivePoll.options.slice(0, 3).map((option) => {
                      const percentage = (
                        (option.votes / mockActivePoll.totalVotes) *
                        100
                      ).toFixed(0);
                      return (
                        <div key={option.id} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="line-clamp-1">{option.text}</span>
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
                    {mockActivePoll.totalVotes} total votes
                  </p>
                </div>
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
