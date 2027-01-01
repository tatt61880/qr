(function () {
  // defer で読み込み、作者画像の到着を待たずに入力を受け付ける。
  function init() {
    const actions = document.getElementById('actions');
    const preview = document.getElementById('preview');
    const save = document.getElementById('save');
    document.getElementById('expand').addEventListener('click', () => preview.showModal());
    const elemText = document.getElementById('input-text');
    const includeLabel = document.getElementById('include-label');
    const elemQrcode = document.getElementById('qrcode');
    elemText.addEventListener('input', update, false);
    includeLabel.addEventListener('change', update);
    // 履歴移動では pageshow の後にフォームの値が復元されることがある。
    window.addEventListener('pageshow', () => setTimeout(update, 0));
    let renderedText;
    let renderedLabel;
    update();

    function update() {
      if (renderedText === elemText.value && renderedLabel === includeLabel.checked) return;
      renderedText = elemText.value;
      renderedLabel = includeLabel.checked;
      if (preview.open) preview.close();
      preview.querySelector('img')?.remove();
      actions.hidden = true;
      save.removeAttribute('href');
      const elemError = document.getElementById('error-message');
      elemError.hidden = true;
      elemError.textContent = '';
      elemText.removeAttribute('aria-invalid');

      if (elemText.value === '') {
        elemQrcode.replaceChildren();
        return;
      }

      try {
        const image = createQrcodeImage({
          text: elemText.value,
          includeLabel: includeLabel.checked,
          width: 300,
          height: 300,
        });
        elemQrcode.replaceChildren(image);
        preview.append(image.cloneNode());
        save.href = image.src;
        save.download = 'qrcode.png';
        actions.hidden = false;
      } catch (error) {
        elemQrcode.replaceChildren();
        elemText.setAttribute('aria-invalid', 'true');
        if (error.message.startsWith('code length overflow.')) {
          elemError.textContent = '入力が長すぎます。文字数を減らしてください。';
        } else {
          elemError.textContent = 'QRコードを作成できませんでした。入力内容を確認してください。';
        }
        elemError.hidden = false;
      }
    }
  }
  init();

  function wrapLabel(ctx, text, maxWidth) {
    const segmenter = typeof Intl.Segmenter === 'function' && new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    const lines = [];
    for (const paragraph of text.split('\n')) {
      const chars = segmenter ? Array.from(segmenter.segment(paragraph), (part) => part.segment) : paragraph;
      let line = '';
      for (const char of chars) {
        if (line && ctx.measureText(line + char).width > maxWidth) {
          lines.push(line);
          line = '';
        }
        line += char;
      }
      lines.push(line);
    }
    return lines;
  }

  function createQrcodeImage(options) {
    if (typeof options === 'string') {
      options = { text: options }; // eslint-disable-line no-param-reassign
    }

    // set default values
    // typeNumber < 1 for automatic calculation
    const settings = Object.assign(
      {
        width: 256,
        height: 256,
        typeNumber: -1,
        correctLevel: window.QRErrorCorrectLevel.L,
        background: '#ffffff',
        foreground: '#000000',
      },
      options,
    );

    function createCanvas() {
      const canvasElem = document.createElement('canvas');
      const qrcode = new window.QRCode(settings.typeNumber, settings.correctLevel);
      qrcode.addText(settings.text);
      qrcode.make();

      const margin = 4;
      const moduleCount = qrcode.getModuleCount();
      const totalModules = moduleCount + 2 * margin;
      // マスの幅を整数ピクセルにそろえ、長い入力でも1マス4px以上を確保する。
      const tileSize = Math.max(4, Math.ceil(Math.max(settings.width, settings.height) / totalModules));
      const size = totalModules * tileSize;
      const ctx = canvasElem.getContext('2d');
      const labelWidth = size - 24;
      let lines = [];
      let lineHeight = 22;
      if (settings.includeLabel) {
        ctx.font = '16px system-ui, sans-serif';
        lines = wrapLabel(ctx, settings.text, labelWidth);
        // 改行が非常に多い場合もキャンバスの高さを16384px以内に収める。
        lineHeight = Math.min(lineHeight, Math.floor((16384 - size - 12) / lines.length));
      }
      canvasElem.width = size;
      canvasElem.height = size + (lines.length ? lines.length * lineHeight + 12 : 0);
      ctx.fillStyle = settings.background;
      ctx.fillRect(0, 0, size, canvasElem.height);
      ctx.fillStyle = settings.foreground;

      for (let row = 0; row < moduleCount; row++) {
        for (let col = 0; col < moduleCount; col++) {
          if (qrcode.isDark(row, col)) {
            ctx.fillRect((col + margin) * tileSize, (row + margin) * tileSize, tileSize, tileSize);
          }
        }
      }

      // 読み取りに必要な4マス分の余白の外に印字する。
      if (lines.length) {
        ctx.font = `${Math.floor(lineHeight * 0.75)}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        lines.forEach((line, i) => ctx.fillText(line, size / 2, size + (i + 0.5) * lineHeight, labelWidth));
      }
      return canvasElem;
    }

    const image = document.createElement('img');
    image.alt = '入力した文字列のQRコード';
    image.src = createCanvas().toDataURL();
    return image;
  }
})();
