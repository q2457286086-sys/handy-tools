(function () {
  const SAMPLE_TEXT = `手边工具是一个纯静态的在线小工具站，所有功能都在你的浏览器里直接完成计算，不会把图片、链接或文本上传到服务器。

目前上线了 4 个常用工具：图片压缩、二维码生成、随机密码生成和字数统计。无论是整理文章字数，还是临时压缩一张配图，打开网页就能立刻使用。

Welcome to a lightweight, privacy-friendly toolkit that works offline-first in any modern browser.`;

  function initWordCountTool() {
    const input = document.getElementById("wc-input");
    const totalEl = document.getElementById("wc-chars-total");
    const noSpaceEl = document.getElementById("wc-chars-nospace");
    const chineseEl = document.getElementById("wc-chinese");
    const englishEl = document.getElementById("wc-english");
    const linesEl = document.getElementById("wc-lines");
    const paragraphsEl = document.getElementById("wc-paragraphs");
    const readingTimeEl = document.getElementById("wc-reading-time");

    const copyBtn = document.getElementById("wc-copy");
    const sampleBtn = document.getElementById("wc-sample");
    const clearBtn = document.getElementById("wc-clear");

    if (!input) return;

    function updateStats() {
      const raw = input.value;
      const normalized = raw.replace(/\r\n/g, "\n");

      const totalChars = normalized.length;
      const noSpaceChars = normalized.replace(/\s/g, "").length;
      const chineseMatches = normalized.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g);
      const chineseCount = chineseMatches ? chineseMatches.length : 0;

      const englishMatches = normalized.match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g);
      const englishWords = englishMatches ? englishMatches.length : 0;

      const lineCount = normalized.length === 0 ? 0 : normalized.split("\n").length;

      // 段落数：以空行分隔的非空文本块
      const trimmed = normalized.trim();
      const paragraphCount = trimmed.length === 0
        ? 0
        : trimmed.split(/\n\s*\n+/).filter((block) => block.trim().length > 0).length;

      // 估算阅读时间：中文约 300 字/分钟，英文约 200 词/分钟
      const minutesRaw = chineseCount / 300 + englishWords / 200;
      let readingLabel = "0 分钟";
      if (noSpaceChars > 0) {
        if (minutesRaw < 1) {
          readingLabel = "不到 1 分钟";
        } else {
          readingLabel = `约 ${Math.ceil(minutesRaw)} 分钟`;
        }
      }

      totalEl.textContent = String(totalChars);
      noSpaceEl.textContent = String(noSpaceChars);
      chineseEl.textContent = String(chineseCount);
      englishEl.textContent = String(englishWords);
      linesEl.textContent = String(lineCount);
      paragraphsEl.textContent = String(paragraphCount);
      readingTimeEl.textContent = `预计阅读时间：${readingLabel}`;
    }

    input.addEventListener("input", updateStats);

    copyBtn.addEventListener("click", async () => {
      if (!input.value) {
        window.ToolApp.showToast("当前没有可复制的文本");
        return;
      }
      const ok = await window.ToolApp.copyText(input.value);
      window.ToolApp.showToast(ok ? "文本已复制到剪贴板" : "复制失败，请手动复制");
    });

    sampleBtn.addEventListener("click", () => {
      input.value = SAMPLE_TEXT;
      updateStats();
      window.ToolApp.showToast("已填入示例文本");
    });

    clearBtn.addEventListener("click", () => {
      input.value = "";
      updateStats();
      input.focus();
    });

    updateStats();
  }

  document.addEventListener("DOMContentLoaded", initWordCountTool);
})();
