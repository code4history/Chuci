/**
 * キャプションと点の列の帯（スライダー S1・ビューア V2 で共用）。
 *
 * - `captionBarModel`: 帯の要否と表示するものを決める（設計書 5.7 の表）。
 * - `renderCaptionBar`: host の中身を作り直して帯を組み立てる。外部由来のキャプションは
 *   textContent だけを通す。mode は CSS のクラスだけを変える。
 * - `captionBarStyles`: 帯の CSS（同じクラス名を前提に、使う側が style へ流し込む）。
 */

export type Indicator = 'dots' | 'counter' | 'none'

export interface CaptionBarModel {
  showBar: boolean
  caption: string
  indicator: Indicator
}

/** 点の列を数字（n / N）に切り替える件数の境目。これを超えたら数字にする */
export const COUNTER_THRESHOLD = 8

/**
 * 帯の規則（設計書 5.7）：
 * - 2 件以上なら帯を出す（キャプションが空でも点の列のために出す）
 * - 1 件だけでキャプションもなければ、帯は出さない
 * - 1 件でキャプションがあれば、キャプションだけの帯を出す
 * - has-thumb のときは点の列を出さない（サムネイル列が代わりを務める）
 * - 8 件を超えたら（狭い帯では 5 件以上で）点の列を「2 / 12」の数字に切り替える
 */
/** 狭い帯（幅 480px 未満）では、これを超えたら（5 件以上で）数字にする（点が長いキャプションを押し縮めないように） */
export const NARROW_COUNTER_THRESHOLD = 4
export const NARROW_BAR_WIDTH = 480

/** 帯の幅から、点の列を数字に切り替える件数の境目を決める */
export function counterThreshold(width: number): number {
  return width > 0 && width < NARROW_BAR_WIDTH ? NARROW_COUNTER_THRESHOLD : COUNTER_THRESHOLD
}

export function captionBarModel(
  count: number,
  caption: string,
  hasThumb: boolean,
  threshold: number = COUNTER_THRESHOLD
): CaptionBarModel {
  let indicator: Indicator = 'none'
  if (!hasThumb && count > threshold) {
    indicator = 'counter'
  } else if (!hasThumb && count > 1) {
    indicator = 'dots'
  }
  return {
    showBar: count > 1 || caption !== '',
    caption,
    indicator
  }
}

/**
 * 帯を host に組み立てる。呼ぶたびに host の中身を作り直す。
 *
 * 構造：`.cc-bar` > `.cc-bar-caption` ＋ `.cc-bar-indicator`
 * mode は `cc-bar--slider` / `cc-bar--viewer` のクラスだけを変える。
 * showBar が false なら何も置かない。
 */
export function renderCaptionBar(
  host: HTMLElement,
  model: CaptionBarModel,
  index: number,
  count: number,
  onJump: (i: number) => void,
  mode: 'slider' | 'viewer'
): void {
  // 作り直す前に、点にあったフォーカスを覚えておく（押した点からフォーカスを失わせない）
  const root = host.getRootNode() as Document | ShadowRoot
  const active = root.activeElement
  const focusedDot =
    active instanceof HTMLElement && active.classList.contains('cc-bar-dot') && host.contains(active)
      ? Number(active.dataset.index)
      : -1

  host.replaceChildren()
  if (!model.showBar) return

  const bar = document.createElement('div')
  bar.className = mode === 'viewer' ? 'cc-bar cc-bar--viewer' : 'cc-bar cc-bar--slider'

  const captionEl = document.createElement('div')
  captionEl.className = 'cc-bar-caption'
  captionEl.textContent = model.caption
  // スライダーの帯は 1 行で省略するので、全文を title で読めるようにする
  if (mode === 'slider' && model.caption) captionEl.title = model.caption

  const indicatorEl = document.createElement('div')
  indicatorEl.className = 'cc-bar-indicator'

  if (model.indicator === 'counter') {
    const counter = document.createElement('span')
    counter.className = 'cc-bar-counter'
    // 点から切り替わったときにフォーカスを受けられるように（Tab の順路には入れない）
    counter.tabIndex = -1
    counter.textContent = `${index + 1} / ${count}`
    indicatorEl.appendChild(counter)
  } else if (model.indicator === 'dots') {
    for (let i = 0; i < count; i++) {
      const dot = document.createElement('button')
      dot.type = 'button'
      dot.className = 'cc-bar-dot'
      dot.dataset.index = String(i)
      dot.setAttribute('aria-label', `Slide ${i + 1}`)
      if (i === index) dot.setAttribute('aria-current', 'true')
      dot.addEventListener('click', () => onJump(i))
      indicatorEl.appendChild(dot)
    }
  }

  bar.append(captionEl, indicatorEl)
  host.appendChild(bar)

  if (focusedDot >= 0) {
    const dot = indicatorEl.querySelector<HTMLButtonElement>(`.cc-bar-dot[data-index="${focusedDot}"]`)
    dot?.focus({ preventScroll: true })
  }
}

/** 帯の CSS。`.cc-bar` 以下のクラス名は renderCaptionBar が作る構造に合わせる */
export const captionBarStyles = `
.cc-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  box-sizing: border-box;
}
.cc-bar-caption {
  flex: 1 1 auto;
  min-width: 0;
}
.cc-bar--slider .cc-bar-caption {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.cc-bar--viewer .cc-bar-caption {
  white-space: normal;
  overflow-wrap: anywhere;
}
.cc-bar-indicator {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 0;
}
.cc-bar-counter {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
/* 当たり判定は 24px 四方（WCAG 2.5.8）。見た目の点は ::before の 8px */
.cc-bar-dot {
  display: inline-grid;
  place-items: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: none;
  border-radius: 50%;
  /* button の既定の文字色（黒）ではなく、帯の文字色を受け継ぐ。スライダーは自前で主題色を指定する */
  color: inherit;
  background: transparent;
  cursor: pointer;
}
.cc-bar-dot::before {
  content: '';
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.35;
}
.cc-bar-dot[aria-current='true']::before {
  opacity: 1;
}
.cc-bar-dot:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: -2px;
}
`
