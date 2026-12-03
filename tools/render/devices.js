// Builds device frames as HTML strings. Used by cover.html and showcase.html.
const STATUS_ICONS = `
  <svg viewBox="0 0 18 12" aria-hidden="true"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>
  <svg viewBox="0 0 16 12" aria-hidden="true"><path d="M8 2.2c2.4 0 4.6.9 6.3 2.5l1.2-1.3A10.6 10.6 0 0 0 8 .4C5.2.4 2.5 1.5.5 3.4l1.2 1.3A9 9 0 0 1 8 2.2Zm0 3.6c1.4 0 2.7.5 3.7 1.4l1.2-1.3A7.2 7.2 0 0 0 8 4c-1.8 0-3.6.7-4.9 1.9l1.2 1.3c1-.9 2.3-1.4 3.7-1.4Zm0 3.6c-.5 0-1 .2-1.3.5L8 11.6l1.3-1.7c-.3-.3-.8-.5-1.3-.5Z"/></svg>
  <svg viewBox="0 0 27 12" aria-hidden="true"><rect x=".5" y=".5" width="22" height="11" rx="3.2" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="17" height="8" rx="2"/><path d="M24 4v4c.8-.3 1.4-1.1 1.4-2S24.8 4.3 24 4Z" opacity=".45"/></svg>`;

export function macbook(src, { width = 640, label = 'MacBook Pro', position = 'top center', fit = 'cover', background = '#111' } = {}) {
  return `<div class="mbp" style="--w:${width}px">
    <div class="mbp__lid">
      <div class="mbp__screen" style="background:${background}"><span class="mbp__notch"></span><img src="${src}" alt="" style="object-position:${position};object-fit:${fit}"><span class="mbp__glare"></span></div>
      <span class="mbp__label">${label}</span>
    </div>
    <div class="mbp__base"></div>
  </div>`;
}

export function iphone(src, { width = 200, position = '50% 0', status = '#fff' } = {}) {
  return `<div class="iph" style="--w:${width}px;--status:${status}">
    <span class="iph__btn iph__btn--action"></span><span class="iph__btn iph__btn--volup"></span>
    <span class="iph__btn iph__btn--voldn"></span><span class="iph__btn iph__btn--power"></span>
    <span class="iph__btn iph__btn--camera"></span>
    <div class="iph__frame"><div class="iph__bezel"><div class="iph__screen" style="--pos:${position}">
      <img src="${src}" alt="">
      <div class="iph__status"><span>9:41</span><span class="icons">${STATUS_ICONS}</span></div>
      <span class="iph__island"></span><span class="iph__home"></span><span class="iph__glare"></span>
    </div></div></div>
  </div>`;
}
