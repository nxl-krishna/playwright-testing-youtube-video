import { test } from '@playwright/test';
import { YoutubePage } from '../pages/youtube.page';
import testData from '../testdata/testdata.json';

test.describe('YouTube Automation Suite', () => {

  test.setTimeout(180000); // 3 Minutes Timeout

  test('Manual Control Scenario: Play -> Screenshot -> Pause -> Replay', async ({ page }) => {
    const youtube = new YoutubePage(page);

    //  CONFIGURATION
    const playInterval = 20000; // 20 sec play
    const pauseDuration = 5000; // 5 sec pause
    const endBuffer = 1.0;      // Safety buffer
    

    await test.step('1. Setup: Open Video', async () => {
      await youtube.navigateTo(testData.youtube.url);
      await youtube.handleAds();
      await youtube.verifyVideoTitle(testData.youtube.videoTitle);
    });

    await test.step('2. Initialize Playback', async () => {
      await youtube.playVideo();
    });

    await test.step('3. Execute Play/Pause Loop', async () => {
      // Get Duration
      const duration = await youtube.getVideoDuration();
      console.log(`[INFO] Total Duration: ${duration.toFixed(2)}s`);

      let currentTime = await youtube.getCurrentTime();
      let cycle = 1;

      //  THE LOOP
      while (currentTime < (duration - endBuffer)) {
        
        
        
        // A. PLAY
        await youtube.playVideo();
        
        const remainingTime = duration - currentTime;
        const waitTime = remainingTime < (playInterval / 1000) 
                         ? remainingTime * 1000 
                         : playInterval;

        console.log(`[ACTION] Playing for ${waitTime/1000}s...`);
        await page.waitForTimeout(waitTime);

        // Update Time & Check End
        currentTime = await youtube.getCurrentTime();
        if (currentTime >= (duration - endBuffer)) break;

        // B. SCREENSHOT
        await youtube.takeScreenshot(`interval-${cycle}-at-${Math.round(currentTime)}s`);

        // C. PAUSE
        console.log(`[ACTION] Pausing for ${pauseDuration/1000}s...`);
        await youtube.pauseVideo();
        await page.waitForTimeout(pauseDuration);

        cycle++;
      }
    });

    await test.step('4. Replay Video', async () => {
      await youtube.replayVideo();
      await page.waitForTimeout(5000); // Watch replay for 5s
    });

    await test.step('5. Stop Video & Finish', async () => {
      await youtube.stopVideo();
      await page.waitForTimeout(2000); // Visual confirmation
    });

  });
});