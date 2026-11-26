import { db } from '../lib/firebase';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';

export class TestAutomationService {
  private intervalId: NodeJS.Timeout | null = null;
  private checkIntervalMs: number;
  private isRunning: boolean = false;

  constructor(checkIntervalMs: number = 60000) {
    this.checkIntervalMs = checkIntervalMs;
  }

  public start() {
    if (this.isRunning) return;
    this.isRunning = true;
    console.log('[TestAutomationService] Started background monitoring for high-priority regressions...');

    this.intervalId = setInterval(async () => {
      await this.pollAndCheckRegressions();
    }, this.checkIntervalMs);
  }

  public stop() {
    if (!this.isRunning) return;
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
    console.log('[TestAutomationService] Stopped background monitoring.');
  }

  private async pollAndCheckRegressions() {
    try {
      const q = query(collection(db, 'evalRuns'), orderBy('timestamp', 'desc'), limit(1));
      const snapshot = await getDocs(q);

      if (!snapshot.empty) {
        const latestRun = snapshot.docs[0].data();
        const failedCount = latestRun.failed || 0;

        console.log(`[TestAutomationService] Polled latest eval run. Failed probes: ${failedCount}`);

        if (failedCount > 0) {
          console.warn(`[TestAutomationService] ⚠️ High-priority regression detected! ${failedCount} probe(s) failed. Triggering automated re-run...`);
          this.triggerAutomatedRerun();
        }
      }
    } catch (err) {
      console.debug('[TestAutomationService] Polling check skipped or index pending:', err);
    }
  }

  private async triggerAutomatedRerun() {
    try {
      const res = await fetch('/api/eval/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ testCases: [] }),
      });
      const data = await res.json();
      console.log('[TestAutomationService] Automated re-run completed successfully:', data.summary);
    } catch (err) {
      console.error('[TestAutomationService] Automated re-run failed:', err);
    }
  }
}

export const testAutomationService = new TestAutomationService(30000);
