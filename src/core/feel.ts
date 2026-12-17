/** Shared interaction tuning values. Extend this object for later viewer work. */
export const FEEL = {
  dragThresholdPx: 8,
  swipeCommitRatio: 0.2,
  swipeVelocityPxPerMs: 0.35,
  slideTransitionMs: 250,
  slideAutoplayMs: 5000,
  dampingFactor: 0.9,
  dampingReferenceHz: 60,
  rotateSpeed: 1,
  panSpeed: 1,
  wheelZoomStep: 0.0015,
  imageMinZoom: 0.25,
  imageMaxZoom: 8,
  panoramaMaxPitchDeg: 85,
  panoramaMinFovDeg: 30,
  panoramaMaxFovDeg: 100,
  doubleTapMs: 300,
  doubleTapSlopPx: 24,
  barHideDelayMs: 3000
} as const;

export const CONTROLS_HINT = {
  ja: "1 本指／左ドラッグ：回転／移動　2 本指／右ドラッグ：平行移動　ホイール／ピンチ：拡大縮小　ダブルクリック／ダブルタップ：初期表示に戻す",
  en: "One finger / left drag: rotate / move  Two fingers / right drag: pan  Wheel / pinch: zoom  Double-click / double-tap: reset view"
} as const;

/** 「?」の説明に並べる行。1 行 1 項目で、リストとして表示する */
export const HELP_TEXT = {
  ja: {
    pointerImage: [
      "ドラッグ（1 本指・2 本指・左右のボタン）：移動",
      "ホイール／ピンチ：拡大縮小",
      "ダブルクリック／ダブルタップ：画面に合わせる"
    ],
    pointer3d: [
      "1 本指／左ドラッグ：回転",
      "2 本指／右ドラッグ：平行移動",
      "ホイール／ピンチ：近づく・離れる",
      "ダブルクリック／ダブルタップ：初期の視点に戻す"
    ],
    pointerPanorama: [
      "ドラッグ：見回す",
      "ホイール／ピンチ：視野を広げる・狭める",
      "ダブルクリック／ダブルタップ：初期の向きに戻す"
    ],
    keys: ["← →：前・次", "Esc：閉じる", "?：この説明"],
    zoomKeys: ["+ −：拡大・縮小"],
    resetKeysImage: ["0：画面に合わせる"],
    resetKeys3d: ["0：初期の視点に戻す"],
    resetKeysPanorama: ["0：初期の向きに戻す"],
    rotateKeys: ["L R：左・右へ回転"]
  },
  en: {
    pointerImage: [
      "Drag (one or two fingers, left or right button): move",
      "Wheel / pinch: zoom",
      "Double-click / double-tap: fit to screen"
    ],
    pointer3d: [
      "One finger / left drag: rotate",
      "Two fingers / right drag: pan",
      "Wheel / pinch: move closer or farther",
      "Double-click / double-tap: reset camera"
    ],
    pointerPanorama: [
      "Drag: look around",
      "Wheel / pinch: change the field of view",
      "Double-click / double-tap: reset direction"
    ],
    keys: ["← →: previous / next", "Esc: close", "?: this help"],
    zoomKeys: ["+ −: zoom in / out"],
    resetKeysImage: ["0: fit to screen"],
    resetKeys3d: ["0: reset camera"],
    resetKeysPanorama: ["0: reset direction"],
    rotateKeys: ["L R: rotate left / right"]
  }
} as const;
