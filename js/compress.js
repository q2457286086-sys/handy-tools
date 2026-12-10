(function () {
  let currentFile = null;
  let currentImage = null;
  let origObjectUrl = null;
  let compressedBlob = null;
  let compressedObjectUrl = null;

  function initCompressTool() {
    const input = document.getElementById("compress-input");
    const dropzone = document.getElementById("compress-dropzone");
    const qualitySlider = document.getElementById("compress-quality");
    const qualityVal = document.getElementById("compress-quality-val");
    const formatSelect = document.getElementById("compress-format");
    const maxWidthSelect = document.getElementById("compress-maxwidth");

    const emptyBox = document.getElementById("compress-empty");
    const resultBox = document.getElementById("compress-result");
    const origSizeEl = document.getElementById("compress-orig-size");
    const newSizeEl = document.getElementById("compress-new-size");
    const ratioEl = document.getElementById("compress-ratio");
    const dimsEl = document.getElementById("compress-dims");
    const origNameEl = document.getElementById("compress-orig-name");
    const origImgEl = document.getElementById("compress-orig-img");
    const newImgEl = document.getElementById("compress-new-img");
    const downloadBtn = document.getElementById("compress-download");
    const resetBtn = document.getElementById("compress-reset");

    if (!input) return;

    function revokeUrls() {
      if (origObjectUrl) {
        URL.revokeObjectURL(origObjectUrl);
        origObjectUrl = null;
      }
      if (compressedObjectUrl) {
        URL.revokeObjectURL(compressedObjectUrl);
        compressedObjectUrl = null;
      }
    }

    function runCompress() {
      if (!currentImage || !currentFile) return;

      const quality = Math.min(1, Math.max(0.1, Number(qualitySlider.value) / 100));
      const mimeType = formatSelect.value;
      const maxWidth = Number(maxWidthSelect.value);

      let targetW = currentImage.naturalWidth;
      let targetH = currentImage.naturalHeight;
      if (maxWidth > 0 && targetW > maxWidth) {
        targetH = Math.round((targetH * maxWidth) / targetW);
        targetW = maxWidth;
      }

      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");

      // JPG 不支持透明通道，先铺白底避免黑边
      if (mimeType === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, targetW, targetH);
      }

      ctx.drawImage(currentImage, 0, 0, targetW, targetH);

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            window.ToolApp.showToast("当前浏览器不支持该格式导出，请尝试 JPG 或 PNG");
            return;
          }
          compressedBlob = blob;
          if (compressedObjectUrl) URL.revokeObjectURL(compressedObjectUrl);
          compressedObjectUrl = URL.createObjectURL(blob);

          origSizeEl.textContent = window.ToolApp.formatBytes(currentFile.size);
          newSizeEl.textContent = window.ToolApp.formatBytes(blob.size);
          dimsEl.textContent = `${targetW} × ${targetH}`;
          newImgEl.src = compressedObjectUrl;

          const diff = currentFile.size - blob.size;
          const pct = currentFile.size > 0 ? Math.abs((diff / currentFile.size) * 100).toFixed(1) : "0.0";
          ratioEl.classList.remove("is-good", "is-warn");
          if (diff >= 0) {
            ratioEl.textContent = `减少 ${pct}%`;
            ratioEl.classList.add("is-good");
          } else {
            ratioEl.textContent = `增加 ${pct}%`;
            ratioEl.classList.add("is-warn");
          }

          emptyBox.hidden = true;
          resultBox.hidden = false;
        },
        mimeType,
        mimeType === "image/png" ? undefined : quality
      );
    }

    function handleFile(file) {
      if (!file || !file.type.startsWith("image/")) {
        window.ToolApp.showToast("请选择有效的图片文件（JPG / PNG / WebP）");
        return;
      }

      revokeUrls();
      currentFile = file;
      origObjectUrl = URL.createObjectURL(file);

      const img = new Image();
      img.onload = () => {
        currentImage = img;
        origNameEl.textContent = `（${file.name}）`;
        origImgEl.src = origObjectUrl;
        runCompress();
      };
      img.onerror = () => {
        window.ToolApp.showToast("无法读取这张图片，请换一张重试");
      };
      img.src = origObjectUrl;
    }

    input.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) handleFile(file);
    });

    ["dragenter", "dragover"].forEach((evt) => {
      dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        dropzone.classList.add("is-dragover");
      });
    });

    ["dragleave", "drop"].forEach((evt) => {
      dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        dropzone.classList.remove("is-dragover");
      });
    });

    dropzone.addEventListener("drop", (e) => {
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) handleFile(file);
    });

    qualitySlider.addEventListener("input", () => {
      qualityVal.textContent = `${qualitySlider.value}%`;
      runCompress();
    });

    formatSelect.addEventListener("change", runCompress);
    maxWidthSelect.addEventListener("change", runCompress);

    downloadBtn.addEventListener("click", () => {
      if (!compressedBlob || !currentFile) return;
      const extMap = {
        "image/jpeg": "jpg",
        "image/webp": "webp",
        "image/png": "png",
      };
      const ext = extMap[formatSelect.value] || "jpg";
      const baseName = currentFile.name.replace(/\.[^.]+$/, "") || "image";
      const a = document.createElement("a");
      a.href = compressedObjectUrl;
      a.download = `${baseName}-compressed.${ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.ToolApp.showToast("已开始下载压缩图片");
    });

    resetBtn.addEventListener("click", () => {
      revokeUrls();
      currentFile = null;
      currentImage = null;
      compressedBlob = null;
      input.value = "";
      origImgEl.removeAttribute("src");
      newImgEl.removeAttribute("src");
      resultBox.hidden = true;
      emptyBox.hidden = false;
    });
  }

  document.addEventListener("DOMContentLoaded", initCompressTool);
})();
