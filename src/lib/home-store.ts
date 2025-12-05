import type { HomeStoreState, NostrEvent, NostrFilter, NostrPublisher } from './types';
import { NostrPool } from './nostr-client';
import { CREATOR_PUBKEY } from './config';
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
  private seenEventIds = new Set<string>();
  private pendingNotification = false;

  private getInitialState(): HomeStoreState {
    return {
      creatorProfile: undefined,
      creatorProfileEvent: undefined,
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
    // Check if already initialized with same config
    if (
      this.config &&
      this.config.artistPubkey === config.artistPubkey &&
      JSON.stringify(this.config.relays.sort()) === JSON.stringify(config.relays.sort())
    ) {
      return;
    }

    this.config = config;
    this.state = this.getInitialState();
    this.seenEventIds.clear();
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
    // Split into two categories:
    // A) Creator-owned content: MUST include authors: [artistPubkey]
    // B) Fan/community content: MUST filter by creator tag to scope to this app
    const filters: NostrFilter[] = [
      // ========== CREATOR-OWNED CONTENT ==========
      // Creator Profile (MUST be from CREATOR_PUBKEY only)
      { kinds: [0], authors: [CREATOR_PUBKEY], limit: 1 },

      // Works
      { kinds: [31001], authors: [artistPubkey], limit: 24 },

      // Moodboards
      { kinds: [31002], authors: [artistPubkey], limit: 4 },

      // Gear
      { kinds: [31003], authors: [artistPubkey], limit: 4 },

      // Updates/news (creator-authored)
      { kinds: [1], authors: [artistPubkey], '#t': ['update', 'news'], limit: 10 },

      // Creative Lab (long-form)
      { kinds: [30023], authors: [artistPubkey], limit: 12 },

      // Poll questions (creator-authored)
      { kinds: [34189], authors: [artistPubkey], limit: 3 },

      // ========== FAN/COMMUNITY CONTENT ==========
      // Q&A questions (from ANY user, scoped to this app via creator tag)
      { kinds: [1], '#t': ['qa', 'question'], '#p': [artistPubkey], limit: 50 },

      // Fan wall messages (from ANY user, scoped to this app via creator tag)
      { kinds: [1], '#t': ['fan-wall', 'message'], '#p': [artistPubkey], limit: 50 },

      // Poll votes (from ANY user, scoped to this app via creator tag)
      { kinds: [8879], '#t': ['poll-vote'], '#p': [artistPubkey], limit: 200 },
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
   * Handle incoming Nostr event with deduplication
   */
  private handleEvent(event: NostrEvent): void {
    try {
      // Deduplication: Skip if we've already processed this event
      if (this.seenEventIds.has(event.id)) {
        return;
      }
      this.seenEventIds.add(event.id);

      let didUpdate = false;

      switch (event.kind) {
        case 0: {
          // CRITICAL: Only accept profiles from CREATOR_PUBKEY
          if (event.pubkey !== CREATOR_PUBKEY) {
            console.warn('[HomeStore] Ignoring profile from non-creator pubkey:', event.pubkey);
            break;
          }
          
          const profile = parseProfile(event);
          if (profile) {
            // Only update if newer or doesn't exist
            if (!this.state.creatorProfile || event.created_at > (this.state.creatorProfileEvent?.created_at || 0)) {
              this.state.creatorProfile = profile;
              this.state.creatorProfileEvent = event; // Store raw event for editing
              didUpdate = true;
              console.log('[HomeStore] Creator profile updated:', profile.name);
            }
          }
          break;
        }

        case 1: {
          // Could be update, Q&A, or fan message
          const update = parseUpdate(event);
          if (update) {
            const existing = this.state.updatesById[update.id];
            if (!existing || event.created_at >= existing.createdAt) {
              this.state.updatesById[update.id] = update;
              didUpdate = true;
            }
            break;
          }

          const question = parseQuestion(event);
          if (question) {
            const existing = this.state.questionsById[question.id];
            if (!existing || event.created_at >= existing.createdAt) {
              this.state.questionsById[question.id] = question;
              didUpdate = true;
            }
            break;
          }

          const fanMessage = parseFanMessage(event);
          if (fanMessage) {
            const existing = this.state.fanMessagesById[fanMessage.id];
            if (!existing || event.created_at >= existing.createdAt) {
              this.state.fanMessagesById[fanMessage.id] = fanMessage;
              didUpdate = true;
            }
            break;
          }
          break;
        }

        case 30023: {
          const creativeItem = parseCreativeLab(event);
          if (creativeItem) {
            const existing = this.state.creativeLabById[creativeItem.id];
            if (!existing || event.created_at >= existing.createdAt) {
              this.state.creativeLabById[creativeItem.id] = creativeItem;
              didUpdate = true;
            }
          }
          break;
        }

        case 31001: {
          const work = parseWork(event);
          if (work) {
            const existing = this.state.worksById[work.id];
            if (!existing || event.created_at >= existing.createdAt) {
              this.state.worksById[work.id] = work;
              didUpdate = true;
            }
          }
          break;
        }

        case 31002: {
          const moodboard = parseMoodboard(event);
          if (moodboard) {
            const existing = this.state.moodboardsById[moodboard.id];
            if (!existing || event.created_at >= existing.createdAt) {
              this.state.moodboardsById[moodboard.id] = moodboard;
              didUpdate = true;
            }
          }
          break;
        }

        case 31003: {
          const gear = parseGear(event);
          if (gear) {
            const existing = this.state.gearById[gear.id];
            if (!existing || event.created_at >= existing.createdAt) {
              this.state.gearById[gear.id] = gear;
              didUpdate = true;
            }
          }
          break;
        }

        case 34189: {
          // Poll question
          const pollId = event.id;
          const votes = this.state.pollVotesById[pollId] || [];
          const poll = parsePoll(event, votes);
          if (poll) {
            const existing = this.state.pollsById[poll.id];
            if (!existing || event.created_at >= existing.createdAt) {
              this.state.pollEventsById[pollId] = event;
              this.state.pollsById[poll.id] = poll;
              didUpdate = true;
            }
          }
          break;
        }

        case 8879: {
          // Poll vote
          const pollRef = event.tags.find((t) => t[0] === 'e');
          if (pollRef?.[1]) {
            const pollId = pollRef[1];
            
            // REQUIRED: Vote must reference the app creator
            const pTags = event.tags.filter((t) => t[0] === 'p').map((t) => t[1]);
            if (!pTags.includes(CREATOR_PUBKEY)) {
              // Skip votes not related to this app
              break;
            }
            
            // Check if this vote already exists
            const existingVotes = this.state.pollVotesById[pollId] || [];
            const voteExists = existingVotes.some(v => v.id === event.id);
            
            if (!voteExists) {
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
                  didUpdate = true;
                }
              }
            }
          }
          break;
        }

        default:
          break;
      }

      if (didUpdate) {
        this.state.lastUpdated = Date.now();
        this.scheduleBatchedNotification();
      }
    } catch (error) {
      console.error('[HomeStore] Error handling event:', error);
    }
  }

  /**
   * Schedule a batched notification to avoid excessive re-renders
   */
  private scheduleBatchedNotification(): void {
    if (this.pendingNotification) return;
    
    this.pendingNotification = true;
    
    // Use setTimeout to batch multiple updates in the same tick
    setTimeout(() => {
      this.pendingNotification = false;
      this.notifyListeners();
    }, 0);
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
   * Refresh data (no longer tears down subscription)
   */
  async refresh(): Promise<void> {
    // Refresh is now a no-op - subscriptions stay alive
    // New events will arrive automatically via the existing subscription
    console.log('[HomeStore] Refresh requested - subscription already active');
  }

  /**
   * Add an event optimistically (before relay confirmation)
   */
  addEventOptimistically(event: NostrEvent): void {
    console.log('[HomeStore] Adding event optimistically:', event.id);
    this.handleEvent(event);
  }

  /**
   * Get the shared NostrPool instance for publishing
   */
  getPublisher(): NostrPublisher | null {
    return this.pool;
  }

  /**
   * Get the raw creator profile event (kind 0) for editing
   * This is needed to preserve all metadata fields when updating
   */
  getCreatorProfileEvent(): NostrEvent | undefined {
    return this.state.creatorProfileEvent;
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
