/** <try-risk></try-risk> in a chapter: change the house and watch the risk move. */
const choices = [
  { label: 'กลอนประตู', options: [['พังอยู่', 4], ['ซ่อมแล้ว', 1]] },
  { label: 'ของในบ้าน', options: [['ไม่มีอะไร', 1], ['มีทอง', 5]] },
] as const;

class TryRisk extends HTMLElement {
  #picked = [0, 1];

  connectedCallback() {
    this.innerHTML = choices.map(({ label, options }, row) => `<div role="group" aria-label="${label}"><span>${label}</span>${options.map(([text], i) => `<button type="button" class="key" data-row="${row}" data-option="${i}">${text}</button>`).join('')}</div>`).join('')
      + '<div class="score" aria-live="polite"><span>Risk</span><b></b><i><i></i></i></div><p>คะแนนเต็มด้านละ 5 เป็นตัวเลขสมมุติ</p>';
    this.onclick = (e) => {
      const key = (e.target as Element).closest<HTMLElement>('.key');
      if (!key) return;
      this.#picked[Number(key.dataset.row)] = Number(key.dataset.option);
      this.#show();
    };
    this.#show();
  }

  #show() {
    const [chance, harm] = choices.map(({ options }, row) => options[this.#picked[row]][1]);
    for (const key of this.querySelectorAll<HTMLElement>('.key')) key.setAttribute('aria-pressed', String(this.#picked[Number(key.dataset.row)] === Number(key.dataset.option)));
    this.querySelector('b')!.textContent = `${chance} × ${harm} = ${chance * harm}`;
    this.querySelector<HTMLElement>('i i')!.style.width = `${chance * harm * 4}%`;
  }
}
if (!customElements.get('try-risk')) customElements.define('try-risk', TryRisk);
