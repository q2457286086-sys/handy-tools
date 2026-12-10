(function () {
  function initQrTool() {
    const textInput = document.getElementById("qr-text");
    const sizeSelect = document.getElementById("qr-size");
    const eccSelect = document.getElementById("qr-ecc");
    const generateBtn = document.getElementById("qr-generate");
    const clearBtn = document.getElementById("qr-clear");
    const downloadBtn = document.getElementById("qr-download");
    const canvas = document.getElementById("qr-canvas");
    const placeholder = document.getElementById("qr-placeholder");
    const statusEl = document.getElementById("qr-status");

    if (!textInput || !canvas) return;

    let hasQr = false;

    function renderQr(silentIfEmpty) {
      const content = textInput.value.trim();
      if (!content) {
        hasQr = false;
        placeholder.hidden = false;
        downloadBtn.disabled = true;
        statusEl.textContent = silentIfEmpty ? "" : "请先输入文字或链接";
        return;
      }

      if (typeof window.qrcode !== "function") {
        statusEl.textContent = "二维码库尚未加载完成，请检查网络连接后刷新重试。";
        return;
      }

      try {
        // 启用 UTF-8 编码，确保中文内容能被扫码器正确识别
        if (window.qrcode.stringToBytesFuncs && window.qrcode.stringToBytesFuncs["UTF-8"]) {
          window.qrcode.stringToBytes = window.qrcode.stringToBytesFuncs["UTF-8"];
        }

        const ecc = eccSelect.value || "M";
        const size = Number(sizeSelect.value) || 384;
        const qr = window.qrcode(0, ecc);
        qr.addData(content, "Byte");
        qr.make();

        const moduleCount = qr.getModuleCount();
        const quietZoneModules = 4;
        const totalModules = moduleCount + quietZoneModules * 2;

        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, size, size);

        const cellSize = size / totalModules;
        ctx.fillStyle = "#111111";

        for (let r = 0; r < moduleCount; r++) {
          for (let c = 0; c < moduleCount; c++) {
            if (qr.isDark(r, c)) {
              const x = Math.floor((c + quietZoneModules) * cellSize);
              const y = Math.floor((r + quietZoneModules) * cellSize);
              const w = Math.ceil((c + quietZoneModules + 1) * cellSize) - x;
              const h = Math.ceil((r + quietZoneModules + 1) * cellSize) - y;
              ctx.fillRect(x, y, w, h);
            }
          }
        }

        hasQr = true;
        placeholder.hidden = true;
        downloadBtn.disabled = false;
        statusEl.textContent = `已生成 ${size} × ${size} px 二维码（容错级别 ${ecc}）`;
      } catch (err) {
        hasQr = false;
        placeholder.hidden = false;
        downloadBtn.disabled = true;
        statusEl.textContent = "内容过长，超出单个二维码容量上限，请精简后再试。";
      }
    }

    generateBtn.addEventListener("click", () => renderQr(false));

    sizeSelect.addEventListener("change", () => {
      if (hasQr || textInput.value.trim()) renderQr(true);
    });

    eccSelect.addEventListener("change", () => {
      if (hasQr || textInput.value.trim()) renderQr(true);
    });

    textInput.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        renderQr(false);
      }
    });

    clearBtn.addEventListener("click", () => {
      textInput.value = "";
      hasQr = false;
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      placeholder.hidden = false;
      downloadBtn.disabled = true;
      statusEl.textContent = "";
      textInput.focus();
    });

    downloadBtn.addEventListener("click", () => {
      if (!hasQr) return;
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = `qrcode-${sizeSelect.value}px.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.ToolApp.showToast("二维码 PNG 已开始下载");
    });
  }

  document.addEventListener("DOMContentLoaded", initQrTool);
})();
