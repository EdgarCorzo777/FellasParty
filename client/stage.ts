import Phaser from "phaser";
import { draw } from "./draw";
import type { State } from "../shared/catalog";
export function mountStage(parent: HTMLDivElement, read: () => State | null) {
  class Stage extends Phaser.Scene {
    layer!: Phaser.Textures.CanvasTexture;
    create() {
      this.layer = this.textures.createCanvas("arena", 1000, 560)!;
      this.add.image(0, 0, "arena").setOrigin(0);
    }
    update(time: number) {
      const s = read();
      if (s && this.layer) {
        draw(this.layer.context, s, time);
        this.layer.refresh();
      }
    }
  }
  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    width: 1000,
    height: 560,
    parent,
    scene: Stage,
    backgroundColor: "#302f3c",
    audio: { noAudio: true },
    banner: false,
    fps: { target: 30 },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  });
  return () => game.destroy(true);
}
