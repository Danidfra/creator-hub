import type { HomeStoreState, NostrEvent, NostrFilter } from './types';
import { NostrPool } from './nostr-client';
import {
  parseProfile,
  parseWork,
  parseUpdate,
  parseCreativeLab,
  parseMoodboard,
  parseGear,
  parsePoll,
  parseQuestion,
  parseFanMessage,
} from './parsers';

/**
 * Configuration for the home store
 */
interface HomeStoreConfig {
  artistPubkey: string;
  relays: string[];
}

/**
 * Home data store - singleton managing all home page data
 */
class HomeStore {
  private state: HomeStoreState = this.getInitialState();
  private listeners = new Set<() => void>();
  private pool: NostrPool | null = null;
  private unsubscribe: (() => void) | null = null;
  private config: HomeStoreConfig | null = null;
  private refCount = 0;

  private getInitialState(): HomeStoreState {
    return {
      profile: undefined,
      worksById: {},
      updatesById: {},
      creativeLabById: {},
      moodboardsById: {},
      gearById: {},
      pollsById: {},
      pollEventsById: {},
      pollVotesById: {},
      questionsById: {},
      fanMessagesById: {},
      isLoading: true,
      isError: false,
      error: undefined,
      lastUpdated: 0,
    };
  }

  /**
   * Initialize the store with config
   */
  init(config: HomeStoreConfig): void {
    if (this.config && this.config.artistPubkey === config.artistPubkey) {
      // Already initialized with same config
      return;
    }

    this.config = config;
    this.state = this.getInitialState();
    this.setupSubscription();
  }

  /**
   * Increment reference count
   */
  acquire(): void {
    this.refCount++;
  }

  /**
   * Decrement reference count and cleanup if needed
   */
  release(): void {
    this.refCount--;

    if (this.refCount <= 0) {
      this.refCount = 0;
      // Keep subscription alive for 30 seconds after last user
      setTimeout(() => {
        if (this.refCount === 0) {
          this.cleanup();
        }
      }, 30000);
    }
  }

  /**
   * Setup Nostr subscription
   */
  private async setupSubscription(): Promise<void> {
    if (!this.config) return;

    // Clean up existing subscription
    if (this.unsubscribe) {
      this.unsubscribe();
      this.unsubscribe = null;
    }

    if (this.pool) {
      this.pool.close();
    }

    // Create new pool
    this.pool = new NostrPool(this.config.relays);

    try {
      await this.pool.connect();
    } catch (error) {
      console.error('[HomeStore] Failed to connect to relays:', error);
      this.setState({
        isError: true,
        error: error as Error,
        isLoading: false,
      });
      return;
    }

    const { artistPubkey } = this.config;

    // Build filters for all home data
    const filters: NostrFilter[] = [
      // Profile
      { kinds: [0], authors: [artistPubkey], limit: 1 },

      // Works
      { kinds: [31001], authors: [artistPubkey], limit: 24 },

      // Moodboards
      { kinds: [31002], authors: [artistPubkey], limit: 4 },

      // Gear
      { kinds: [31003], authors: [artistPubkey], limit: 4 },

      // Updates/news
      { kinds: [1], authors: [artistPubkey], '#t': ['update', 'news'], limit: 10 },

      // Creative Lab (long-form)
      { kinds: [30023], authors: [artistPubkey], limit: 12 },

      // Polls
      { kinds: [34189], authors: [artistPubkey], limit: 3 },

      // Poll votes (we'll fetch these for active polls)
      { kinds: [8879], '#t': ['poll-vote'], limit: 100 },

      // Q&A
      { kinds: [1], '#t': ['qa', 'question'], limit: 10 },

      // Fan messages
      { kinds: [1], '#t': ['fan-wall', 'message'], limit: 10 },
    ];

    // Subscribe
    this.unsubscribe = this.pool.subscribe(filters, {
      onEvent: (event) => {
        this.handleEvent(event);
      },
      onEose: () => {
        console.log('[HomeStore] Initial data loaded');
        this.setState({ isLoading: false });
      },
      onError: (error) => {
        console.error('[HomeStore] Subscription error:', error);
        this.setState({
          isError: true,
          error,
          isLoading: false,
        });
      },
    });
  }

  /**
   * Handle incoming Nostr event
   */
  private handleEvent(event: NostrEvent): void {
    try {
      switch (event.kind) {
        case 0: {
          const profile = parseProfile(event);
          if (profile) {
            this.setState({ profile });
          }
          break;
        }

        case 1: {
          // Could be update, Q&A, or fan message
          const update = parseUpdate(event);
          if (update) {
            this.state.updatesById[update.id] = update;
            this.notifyListeners();
            break;
          }

          const question = parseQuestion(event);
          if (question) {
            this.state.questionsById[question.id] = question;
            this.notifyListeners();
            break;
          }

          const fanMessage = parseFanMessage(event);
          if (fanMessage) {
            this.state.fanMessagesById[fanMessage.id] = fanMessage;
            this.notifyListeners();
            break;
          }
          break;
        }

        case 30023: {
          const creativeItem = parseCreativeLab(event);
          if (creativeItem) {
            this.state.creativeLabById[creativeItem.id] = creativeItem;
            this.notifyListeners();
          }
          break;
        }

        case 31001: {
          const work = parseWork(event);
          if (work) {
            this.state.worksById[work.id] = work;
            this.notifyListeners();
          }
          break;
        }

        case 31002: {
          const moodboard = parseMoodboard(event);
          if (moodboard) {
            this.state.moodboardsById[moodboard.id] = moodboard;
            this.notifyListeners();
          }
          break;
        }

        case 31003: {
          const gear = parseGear(event);
          if (gear) {
            this.state.gearById[gear.id] = gear;
            this.notifyListeners();
          }
          break;
        }

        case 34189: {
          // Poll question
          const pollId = event.id;
          const votes = this.state.pollVotesById[pollId] || [];
          const poll = parsePoll(event, votes);
          if (poll) {
            this.state.pollEventsById[pollId] = event;
            this.state.pollsById[poll.id] = poll;
            this.notifyListeners();
          }
          break;
        }

        case 8879: {
          // Poll vote
          const pollRef = event.tags.find((t) => t[0] === 'e');
          if (pollRef?.[1]) {
            const pollId = pollRef[1];
            if (!this.state.pollVotesById[pollId]) {
              this.state.pollVotesById[pollId] = [];
            }
            this.state.pollVotesById[pollId].push(event);

            // Recompute poll with new votes
            const pollEvent = this.state.pollEventsById[pollId];
            if (pollEvent) {
              const votes = this.state.pollVotesById[pollId];
              const poll = parsePoll(pollEvent, votes);
              if (poll) {
                this.state.pollsById[poll.id] = poll;
              }
            }
            this.notifyListeners();
          }
          break;
        }

        default:
          break;
      }

      this.state.lastUpdated = Date.now();
    } catch (error) {
      console.error('[HomeStore] Error handling event:', error);
    }
  }

  /**
   * Get current state
   */
  getState(): HomeStoreState {
    return this.state;
  }

  /**
   * Subscribe to state changes
   */
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * Update state
   */
  private setState(updates: Partial<HomeStoreState>): void {
    this.state = { ...this.state, ...updates };
    this.notifyListeners();
  }

  /**
   * Notify all listeners
   */
  private notifyListeners(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }

  /**
   * Refresh data
   */
  async refresh(): Promise<void> {
    if (!this.config) return;

    this.setState({ isLoading: true, isError: false, error: undefined });

    // Reconnect and resubscribe
    await this.setupSubscription();
  }

  /**
   * Cleanup
   */
  private cleanup(): void {
    console.log('[HomeStore] Cleaning up...');

    if (this.unsubscribe) {
      this.unsubscribe();
      this.unsubscribe = null;
    }

    if (this.pool) {
      this.pool.close();
      this.pool = null;
    }

    this.listeners.clear();
  }
}

// Singleton instance
export const homeStore = new HomeStore();
