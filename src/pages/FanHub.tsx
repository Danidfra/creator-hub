import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  mockLatestQuestion,
  mockLatestFanMessage,
  mockActivePoll,
} from '@/lib/mockData';
import {
  HelpCircle,
  Heart,
  BarChart3,
  MessageCircle,
  Send,
} from 'lucide-react';

export function FanHub() {
  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-12 md:py-20">
        <div className="space-y-12">
          {/* Header */}
          <div className="text-center space-y-4">
            <h1 className="text-4xl md:text-5xl font-bold">FanHub</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Connect, share, and be part of the community
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Q&A Section */}
            <Card className="lg:col-span-2 border-2 hover:border-primary/30 transition-all">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <HelpCircle className="h-5 w-5 text-primary" />
                  <CardTitle>Ask Me Anything</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-medium">{mockLatestQuestion.question}</p>
                      <Badge variant="secondary" className="shrink-0 text-xs">
                        Answered
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Asked by {mockLatestQuestion.askedBy} on{' '}
                      {new Date(mockLatestQuestion.date).toLocaleDateString()}
                    </p>
                    <div className="pt-2 border-t">
                      <p className="text-sm italic">"{mockLatestQuestion.answer}"</p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <p className="text-sm text-muted-foreground mb-3">
                    Have a question? Submit it below!
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Ask your question..."
                      className="flex-1 px-4 py-2 rounded-lg border bg-background"
                      disabled
                    />
                    <Button disabled>
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    (Q&A submission will be enabled with Nostr integration)
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Active Poll */}
            <Card className="border-2 hover:border-accent/30 transition-all">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-accent" />
                  <CardTitle>Community Poll</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="font-medium">{mockActivePoll.question}</p>
                <div className="space-y-3">
                  {mockActivePoll.options.map((option) => {
                    const percentage = (
                      (option.votes / mockActivePoll.totalVotes) *
                      100
                    ).toFixed(0);
                    return (
                      <button
                        key={option.id}
                        className="w-full text-left space-y-2 p-3 rounded-lg border hover:border-accent/50 transition-all"
                        disabled
                      >
                        <div className="flex justify-between text-sm">
                          <span>{option.text}</span>
                          <span className="text-muted-foreground font-medium">
                            {percentage}%
                          </span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-accent transition-all"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
                <div className="pt-2 text-sm text-muted-foreground">
                  {mockActivePoll.totalVotes} votes •{' '}
                  {mockActivePoll.endDate &&
                    `Ends ${new Date(mockActivePoll.endDate).toLocaleDateString()}`}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Fan Messages Wall */}
          <section className="space-y-6">
            <div className="flex items-center gap-2">
              <Heart className="h-6 w-6 text-primary" />
              <h2 className="text-3xl font-bold">Fan Messages</h2>
            </div>
            <p className="text-muted-foreground">
              Messages from the community — share your story, feedback, or just say hi!
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Card className="border-2 hover:border-primary/30 transition-all">
                <CardContent className="p-6 space-y-3">
                  <p className="text-sm italic">"{mockLatestFanMessage.message}"</p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>— {mockLatestFanMessage.from}</span>
                    <span>{new Date(mockLatestFanMessage.date).toLocaleDateString()}</span>
                  </div>
                </CardContent>
              </Card>

              {/* Placeholder cards */}
              <Card className="border-dashed">
                <CardContent className="p-6 flex items-center justify-center min-h-[150px]">
                  <div className="text-center space-y-2">
                    <MessageCircle className="h-8 w-8 text-muted-foreground mx-auto" />
                    <p className="text-sm text-muted-foreground">
                      More messages coming soon
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-dashed">
                <CardContent className="p-6 flex items-center justify-center min-h-[150px]">
                  <div className="text-center space-y-2">
                    <MessageCircle className="h-8 w-8 text-muted-foreground mx-auto" />
                    <p className="text-sm text-muted-foreground">
                      Share your message!
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="pt-4">
              <Card>
                <CardContent className="p-6">
                  <p className="text-sm text-muted-foreground mb-3">
                    Leave a message for the community
                  </p>
                  <div className="space-y-3">
                    <textarea
                      placeholder="Share your thoughts..."
                      className="w-full px-4 py-3 rounded-lg border bg-background min-h-[100px] resize-none"
                      disabled
                    />
                    <Button disabled className="w-full md:w-auto">
                      <Send className="mr-2 h-4 w-4" />
                      Post Message
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    (Messaging will be enabled with Nostr integration)
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
