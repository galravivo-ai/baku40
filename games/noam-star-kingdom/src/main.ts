// Game Engine entry: Phaser 3 (WebGL), 1920×1080 scaled to fit any 16:9 screen.
import Phaser from 'phaser';
import { loadFonts } from './core/fonts';
import { loadContentOverrides } from './core/content';
import { Save } from './core/save';
import { Voice } from './core/voice';
import { Sound } from './core/audio';
import { BootScene } from './scenes/BootScene';
import { TitleScene } from './scenes/TitleScene';
import { MapScene } from './scenes/MapScene';
import { WorldHubScene } from './scenes/WorldHubScene';
import { RewardScene } from './scenes/RewardScene';
import { CollectionScene, FreeGamesScene } from './scenes/CollectionScene';
import { KickGoal } from './scenes/games/KickGoal';
import { BallCount } from './scenes/games/BallCount';
import { LaneDrive } from './scenes/games/LaneDrive';
import { Parking } from './scenes/games/Parking';
import { EggRescue } from './scenes/games/EggRescue';
import { FeedDino } from './scenes/games/FeedDino';
import { HoopShot } from './scenes/games/HoopShot';
import { BasketCount } from './scenes/games/BasketCount';

async function start() {
  Save.load();
  await Promise.all([loadFonts(), loadContentOverrides()]);
  Voice.init();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: 1920,
    height: 1080,
    backgroundColor: '#1d2456',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    render: { antialias: true },
    input: { activePointers: 3 },
    // Use real elapsed time (no smoothing), so timers keep pace on slow machines and unfocused windows.
    fps: { smoothStep: false },
    scene: [BootScene, TitleScene, MapScene, WorldHubScene, RewardScene, CollectionScene, FreeGamesScene, KickGoal, BallCount, LaneDrive, Parking, EggRescue, FeedDino, HoopShot, BasketCount],
  });

  // Any first tap/click/key unlocks audio (browser rule).
  const unlock = () => Sound.unlock();
  window.addEventListener('pointerdown', unlock, { once: true });
  window.addEventListener('keydown', unlock, { once: true });

  // Count play time for the parent dashboard (only while the page is visible).
  window.setInterval(() => {
    if (document.visibilityState === 'visible') { Save.day().seconds += 10; Save.save(); }
  }, 10_000);
  window.addEventListener('beforeunload', () => Save.flush());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { Save.flush(); Voice.stop(); } });

  (window as unknown as { __game: Phaser.Game }).__game = game;
}

void start();
