import { expect } from '@playwright/test';

export class YoutubePage {

  constructor(page) {
    this.page = page;
    this.videoFrame = page.frameLocator('iframe[src*="youtube.com"]');
    
    // Locators
    this.videoPlayer = this.videoFrame.locator('.html5-video-player');
    this.playButton = this.videoFrame.locator('.ytp-play-button');
    this.bigPlayButton = this.videoFrame.locator('.ytp-large-play-button');
    this.skipAdButton = this.videoFrame.locator('.ytp-ad-skip-button');
    this.videoTitle = this.videoFrame.locator('.ytp-title-link');
    this.videoElement = this.videoFrame.locator('video');
  }

  async navigateTo(url) {
    await this.page.goto(url);
    await this.bigPlayButton.waitFor({ state: 'visible', timeout: 60000 });
  }

  async handleAds() {
    try {
      if (await this.skipAdButton.isVisible({ timeout: 2000 })) {
        console.log('[ACTION] Ad detected. Skipping...');
        await this.skipAdButton.click();
        await this.page.waitForTimeout(1000);
      }
    } catch (e) {
      console.log('[INFO] No ads detected.');
    }
  }

  async verifyVideoTitle(expectedText) {
    await this.videoTitle.hover();
    await this.page.waitForTimeout(500);
    const text = await this.videoTitle.innerText();
    console.log(`[INFO] Video Title: ${text}`);
    expect(text).toContain(expectedText);
  }

  // Actions

  async playVideo() {
    // Check if already playing to avoid double clicks
    const isPaused = await this.videoElement.evaluate(vid => vid.paused);
    if (!isPaused) return;

    if (await this.bigPlayButton.isVisible()) {
      await this.bigPlayButton.click({ force: true });
    } else {
      await this.videoPlayer.hover();
      await this.page.waitForTimeout(500);
      await this.playButton.click({ force: true });
    }
    await this.page.waitForTimeout(1000); 
  }

  async pauseVideo() {
    const isPaused = await this.videoElement.evaluate(vid => vid.paused);
    if (isPaused) return;

    await this.videoPlayer.hover();
    await this.page.waitForTimeout(500);
    await this.playButton.click({ force: true });
  }

  async replayVideo() {
    console.log('[ACTION] Replaying video...');
    await this.videoElement.evaluate((vid) => vid.currentTime = 0);
    await this.videoElement.evaluate((vid) => vid.play());
  }

  async stopVideo() {
    console.log('[ACTION] Stopping video...');
    await this.videoElement.evaluate((vid) => vid.pause());
  }

  async takeScreenshot(name) {
    await this.videoPlayer.hover();
    await this.page.waitForTimeout(500); 
    const path = `test-results/screenshots/${name}.png`;
    await this.videoPlayer.screenshot({ path: path });
    console.log(`[EVIDENCE] Screenshot saved: ${path}`);
  }

  // 

  async getVideoDuration() {
    let duration = NaN;
    let attempts = 0;
    while (isNaN(duration) && attempts < 10) {
      duration = await this.videoElement.evaluate(vid => vid.duration);
      if (isNaN(duration)) {
        await this.page.waitForTimeout(1000);
        attempts++;
      }
    }
    return duration;
  }

  async getCurrentTime() {
    return await this.videoElement.evaluate(vid => vid.currentTime);
  }

  async isVideoEnded() {
    return await this.videoElement.evaluate(vid => vid.ended);
  }
}