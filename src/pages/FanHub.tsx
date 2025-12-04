import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useFanHubData } from '@/hooks/useFanHubData';
import { usePublishQuestion } from '@/hooks/usePublishUpdates';
import { usePublishFanMessage } from '@/hooks/usePublishUpdates';
import { usePublishPoll } from '@/hooks/usePublishPolls';
import { useVoteOnPoll } from '@/hooks/usePublishPolls';
import { Nip07Signer } from '@/lib/nostr-signer';
import type { FanHubPreview } from '@/lib/types';
import {
  HelpCircle,
  Heart,
  BarChart3,
  MessageCircle,
  Send,
  Plus,
  AlertCircle,
} from 'lucide-react';

export function FanHub() {
  const [questionText, setQuestionText] = useState('');
  const [messageText, setMessageText] = useState('');
  const [showPollForm, setShowPollForm] = useState(false);
  const [selectedPollOption, setSelectedPollOption] = useState<string>('');
  const [hasNostrExtension, setHasNostrExtension] = useState(false);

  const { questions, fanMessages, polls, isLoading, isError, error, refresh } = useFanHubData();
  const { publish: publishQuestion, isSubmitting: questionSubmitting, error: questionError } = usePublishQuestion();
  const { publish: publishFanMessage, isSubmitting: messageSubmitting, error: messageError } = usePublishFanMessage();
  const { publish: publishPoll, isSubmitting: pollSubmitting, error: pollError } = usePublishPoll();
  const { vote, isSubmitting: voteSubmitting, error: voteError } = useVoteOnPoll();

  const latestQuestion = questions[0];
  const latestFanMessage = fanMessages[0];
  const activePoll = polls[0];

  // Check for Nostr extension on mount
  useEffect(() => {
    setHasNostrExtension(Nip07Signer.isAvailable());
  }, []);

  const handleAskQuestion = async () => {
    if (!questionText.trim()) return;

    const result = await publishQuestion({ question: questionText.trim() });
    if (result.ok) {
      setQuestionText('');
      // No need to call refresh() - optimistic update already added the event to cache
    }
  };

  const handlePostMessage = async () => {
    if (!messageText.trim()) return;

    const result = await publishFanMessage({ content: messageText.trim() });
    if (result.ok) {
      setMessageText('');
      // No need to call refresh() - optimistic update already added the event to cache
    }
  };

  const handleCreatePoll = async (formData: FormData) => {
    const question = formData.get('question') as string;
    const options = [];

    let index = 0;
    while (true) {
      const option = formData.get(`option_${index}`) as string;
      if (!option) break;
      options.push(option);
      index++;
    }

    const result = await publishPoll({ question, options });
    if (result.ok) {
      setShowPollForm(false);
      // No need to call refresh() - optimistic update already added the event to cache
      const form = document.getElementById('add-poll-form') as HTMLFormElement;
      form?.reset();
    }
  };

  const handleVote = async (pollId: string, optionKey: string) => {
    const result = await vote({ pollId, optionKey });
    if (result.ok) {
      setSelectedPollOption(optionKey);
      // No need to call refresh() - optimistic update already added the event to cache
    }
  };

  if (isError) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardContent className="pt-6">
            <div className="text-center space-y-2">
              <h3 className="text-lg font-semibold">Error Loading FanHub</h3>
              <p className="text-muted-foreground">{error?.message}</p>
              <Button onClick={refresh}>Try Again</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-12 md:py-20">
        <div className="space-y-12">
          {/* Header */}
          <div className="text-center space-y-4">
            <h1 className="text-4xl md:text-5xl font-bold">FanHub</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Connect, share, and be part of community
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
                {isLoading ? (
                  <div className="space-y-4">
                    {[...Array(2)].map((_, i) => (
                      <div key={i} className="bg-muted/50 rounded-lg p-4 space-y-2 animate-pulse">
                        <div className="h-4 bg-muted rounded w-3/4" />
                        <div className="h-3 bg-muted rounded w-1/2" />
                        <div className="h-3 bg-muted rounded w-full" />
                      </div>
                    ))}
                  </div>
                ) : questions.length > 0 ? (
                  <div className="space-y-4">
                    {questions.slice(0, 3).map((question) => (
                      <div key={question.id} className="bg-muted/50 rounded-lg p-4 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-medium">{question.question}</p>
                          {question.answer && (
                            <Badge variant="secondary" className="shrink-0 text-xs">
                              Answered
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {new Date(question.createdAt * 1000).toLocaleDateString()}
                        </p>
                        {question.answer && (
                          <div className="pt-2 border-t">
                            <p className="text-sm italic">"{question.answer}"</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    No questions yet. Be the first to ask!
                  </div>
                )}

                <div className="pt-4 border-t">
                  <p className="text-sm text-muted-foreground mb-3">
                    Have a question? Submit it below!
                  </p>
                  {!hasNostrExtension ? (
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        To ask questions, please install a Nostr browser extension like{' '}
                        <a
                          href="https://getalby.com"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline font-medium hover:text-primary"
                        >
                          Alby
                        </a>{' '}
                        or{' '}
                        <a
                          href="https://github.com/fiatjaf/nos2x"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline font-medium hover:text-primary"
                        >
                          nos2x
                        </a>
                        .
                      </AlertDescription>
                    </Alert>
                  ) : (
                    <>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Ask your question..."
                          value={questionText}
                          onChange={(e) => setQuestionText(e.target.value)}
                          className="flex-1 px-4 py-2 rounded-lg border bg-background"
                          onKeyPress={(e) => e.key === 'Enter' && handleAskQuestion()}
                        />
                        <Button onClick={handleAskQuestion} disabled={questionSubmitting || !questionText.trim()}>
                          <Send className="h-4 w-4" />
                        </Button>
                      </div>
                      {questionError && (
                        <p className="text-sm text-destructive mt-2">{questionError.message}</p>
                      )}
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Active Poll */}
            <Card className="border-2 hover:border-accent/30 transition-all">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-accent" />
                    <CardTitle>Community Poll</CardTitle>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => setShowPollForm(true)}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {isLoading ? (
                  <div className="space-y-3 animate-pulse">
                    <div className="h-4 bg-muted rounded w-full" />
                    <div className="h-8 bg-muted rounded" />
                    <div className="h-8 bg-muted rounded" />
                  </div>
                ) : activePoll ? (
                  <>
                    <p className="font-medium">{activePoll.question}</p>
                    {!hasNostrExtension ? (
                      <>
                        <div className="space-y-3">
                          {activePoll.options.map((option) => {
                            const percentage = activePoll.totalVotes > 0
                              ? (option.votes / activePoll.totalVotes) * 100
                              : 0;

                            return (
                              <div
                                key={option.key}
                                className="w-full text-left space-y-2 p-3 rounded-lg border opacity-60"
                              >
                                <div className="flex justify-between text-sm">
                                  <span>{option.label}</span>
                                  <span className="text-muted-foreground font-medium">
                                    {percentage.toFixed(0)}%
                                  </span>
                                </div>
                                <Progress value={percentage} className="h-2" />
                                <div className="text-xs text-muted-foreground">
                                  {option.votes} votes
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        <Alert className="mt-3">
                          <AlertCircle className="h-4 w-4" />
                          <AlertDescription className="text-xs">
                            Install a Nostr extension to vote
                          </AlertDescription>
                        </Alert>
                      </>
                    ) : (
                      <div className="space-y-3">
                        {activePoll.options.map((option) => {
                          const percentage = activePoll.totalVotes > 0
                            ? (option.votes / activePoll.totalVotes) * 100
                            : 0;
                          const isSelected = selectedPollOption === option.key;

                          return (
                            <button
                              key={option.key}
                              onClick={() => handleVote(activePoll.eventId, option.key)}
                              className={`w-full text-left space-y-2 p-3 rounded-lg border transition-all ${
                                isSelected
                                  ? 'border-accent bg-accent/10'
                                  : 'hover:border-accent/50'
                              }`}
                              disabled={voteSubmitting || isSelected}
                            >
                              <div className="flex justify-between text-sm">
                                <span>{option.label}</span>
                                <span className="text-muted-foreground font-medium">
                                  {percentage.toFixed(0)}%
                                </span>
                              </div>
                              <Progress value={percentage} className="h-2" />
                              <div className="text-xs text-muted-foreground">
                                {option.votes} votes
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                    <div className="pt-2 text-sm text-muted-foreground">
                      {activePoll.totalVotes} votes •{' '}
                      {activePoll.endDate &&
                        `Ends ${new Date(activePoll.endDate * 1000).toLocaleDateString()}`}
                    </div>
                    {voteError && (
                      <p className="text-sm text-destructive">{voteError.message}</p>
                    )}
                  </>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <BarChart3 className="h-8 w-8 mx-auto mb-2" />
                    <p className="text-sm">No active polls</p>
                  </div>
                )}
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
              Messages from community — share your story, feedback, or just say hi!
            </p>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(3)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6 space-y-2">
                      <div className="h-4 bg-muted rounded w-full" />
                      <div className="h-4 bg-muted rounded w-3/4" />
                      <div className="h-3 bg-muted rounded w-1/2" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : fanMessages.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {fanMessages.slice(0, 6).map((message) => (
                  <Card key={message.id} className="border-2 hover:border-primary/30 transition-all">
                    <CardContent className="p-6 space-y-3">
                      <p className="text-sm italic">"{message.content}"</p>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>{message.from || 'Anonymous'}</span>
                        <span>{new Date(message.createdAt * 1000).toLocaleDateString()}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {fanMessages.length < 6 && (
                  [...Array(6 - fanMessages.length)].map((_, i) => (
                    <Card key={`placeholder-${i}`} className="border-dashed">
                      <CardContent className="p-6 flex items-center justify-center min-h-[150px]">
                        <div className="text-center space-y-2">
                          <MessageCircle className="h-8 w-8 text-muted-foreground mx-auto" />
                          <p className="text-sm text-muted-foreground">
                            Share your message!
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(3)].map((_, i) => (
                  <Card key={i} className="border-dashed">
                    <CardContent className="p-6 flex items-center justify-center min-h-[150px]">
                      <div className="text-center space-y-2">
                        <MessageCircle className="h-8 w-8 text-muted-foreground mx-auto" />
                        <p className="text-sm text-muted-foreground">
                          Share your message!
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            <div className="pt-4">
              <Card>
                <CardContent className="p-6">
                  <p className="text-sm text-muted-foreground mb-3">
                    Leave a message for community
                  </p>
                  {!hasNostrExtension ? (
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        To post messages, please install a Nostr browser extension like{' '}
                        <a
                          href="https://getalby.com"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline font-medium hover:text-primary"
                        >
                          Alby
                        </a>{' '}
                        or{' '}
                        <a
                          href="https://github.com/fiatjaf/nos2x"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline font-medium hover:text-primary"
                        >
                          nos2x
                        </a>
                        .
                      </AlertDescription>
                    </Alert>
                  ) : (
                    <>
                      <div className="space-y-3">
                        <textarea
                          placeholder="Share your thoughts..."
                          value={messageText}
                          onChange={(e) => setMessageText(e.target.value)}
                          className="w-full px-4 py-3 rounded-lg border bg-background min-h-[100px] resize-none"
                        />
                        <Button
                          onClick={handlePostMessage}
                          disabled={messageSubmitting || !messageText.trim()}
                          className="w-full md:w-auto"
                        >
                          <Send className="mr-2 h-4 w-4" />
                          Post Message
                        </Button>
                      </div>
                      {messageError && (
                        <p className="text-sm text-destructive mt-2">{messageError.message}</p>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            </div>
          </section>
        </div>
      </div>

      {/* Poll Creation Dialog */}
      <Dialog open={showPollForm} onOpenChange={setShowPollForm}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create New Poll</DialogTitle>
          </DialogHeader>
          <form id="add-poll-form" onSubmit={(e) => { e.preventDefault(); handleCreatePoll(new FormData(e.currentTarget)); }} className="space-y-4">
            <div>
              <Label htmlFor="poll-question">Question *</Label>
              <Input id="poll-question" name="question" required />
            </div>

            <div>
              <Label>Options *</Label>
              <div className="space-y-2">
                {[0, 1, 2, 3].map((index) => (
                  <Input key={index} name={`option_${index}`} placeholder={`Option ${index + 1}`} />
                ))}
              </div>
            </div>

            {pollError && (
              <div className="text-sm text-destructive">{pollError.message}</div>
            )}

            <div className="flex justify-end space-x-2">
              <Button type="button" variant="outline" onClick={() => setShowPollForm(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={pollSubmitting}>
                {pollSubmitting ? 'Creating...' : 'Create Poll'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}