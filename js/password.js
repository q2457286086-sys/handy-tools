(function () {
  const CHARSETS = {
    upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    lower: "abcdefghijklmnopqrstuvwxyz",
    number: "0123456789",
    symbol: "!@#$%^&*()-_=+[]{}:;,.?",
  };
  const AMBIGUOUS_RE = /[0Oo1lI]/g;

  function randomInt(max) {
    const array = new Uint32Array(1);
    const limit = Math.floor(0x100000000 / max) * max;
    let num;
    do {
      window.crypto.getRandomValues(array);
      num = array[0];
    } while (num >= limit);
    return num % max;
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function initPasswordTool() {
    const outputEl = document.getElementById("pw-output");
    const copyBtn = document.getElementById("pw-copy");
    const generateBtn = document.getElementById("pw-generate");
    const lengthSlider = document.getElementById("pw-length");
    const lengthVal = document.getElementById("pw-length-val");

    const upperCb = document.getElementById("pw-upper");
    const lowerCb = document.getElementById("pw-lower");
    const numberCb = document.getElementById("pw-number");
    const symbolCb = document.getElementById("pw-symbol");
    const ambiguousCb = document.getElementById("pw-ambiguous");

    const strengthText = document.getElementById("pw-strength-text");
    const strengthFill = document.getElementById("pw-strength-fill");
    const warningEl = document.getElementById("pw-warning");
    const historyWrap = document.getElementById("pw-history-wrap");
    const historyList = document.getElementById("pw-history-list");
    const historyClearBtn = document.getElementById("pw-history-clear");

    if (!outputEl) return;

    const history = [];

    function renderHistory() {
      if (history.length === 0) {
        historyWrap.hidden = true;
        return;
      }
      historyWrap.hidden = false;
      historyList.innerHTML = "";
      history.forEach((pw) => {
        const li = document.createElement("li");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = pw;
        btn.title = "点击复制此密码";
        btn.addEventListener("click", async () => {
          const ok = await window.ToolApp.copyText(pw);
          window.ToolApp.showToast(ok ? "已复制该条密码" : "复制失败，请手动选中复制");
        });
        li.appendChild(btn);
        historyList.appendChild(li);
      });
    }

    function updateStrength(length, poolSize) {
      if (poolSize <= 0) {
        strengthText.textContent = "—";
        strengthFill.style.width = "0%";
        return;
      }
      const entropy = length * Math.log2(poolSize);
      let label = "弱";
      let width = "25%";
      let color = "#b83b2a";

      if (entropy >= 90) {
        label = "极强";
        width = "100%";
        color = "#0f6e56";
      } else if (entropy >= 65) {
        label = "强";
        width = "76%";
        color = "#1f7a5c";
      } else if (entropy >= 45) {
        label = "中";
        width = "50%";
        color = "#b45309";
      }

      strengthText.textContent = `${label}（约 ${Math.round(entropy)} bit）`;
      strengthFill.style.width = width;
      strengthFill.style.backgroundColor = color;
    }

    function generatePassword(recordHistory) {
      const length = Number(lengthSlider.value);
      const excludeAmbiguous = ambiguousCb.checked;

      const selectedSets = [];
      if (upperCb.checked) selectedSets.push(CHARSETS.upper);
      if (lowerCb.checked) selectedSets.push(CHARSETS.lower);
      if (numberCb.checked) selectedSets.push(CHARSETS.number);
      if (symbolCb.checked) selectedSets.push(CHARSETS.symbol);

      const cleanedSets = selectedSets
        .map((s) => (excludeAmbiguous ? s.replace(AMBIGUOUS_RE, "") : s))
        .filter((s) => s.length > 0);

      if (cleanedSets.length === 0) {
        warningEl.textContent = "请至少保留一种字符种类，才能生成密码。";
        warningEl.hidden = false;
        outputEl.value = "";
        updateStrength(0, 0);
        return;
      }

      warningEl.hidden = true;
      const fullPool = cleanedSets.join("");
      const chars = [];

      // 每种选中的字符集至少出现 1 次
      cleanedSets.forEach((set) => {
        if (chars.length < length) {
          chars.push(set[randomInt(set.length)]);
        }
      });

      while (chars.length < length) {
        chars.push(fullPool[randomInt(fullPool.length)]);
      }

      const password = shuffle(chars).join("");
      outputEl.value = password;
      updateStrength(length, fullPool.length);

      if (recordHistory) {
        history.unshift(password);
        if (history.length > 5) history.pop();
        renderHistory();
      }
    }

    lengthSlider.addEventListener("input", () => {
      lengthVal.textContent = `${lengthSlider.value} 位`;
      generatePassword(false);
    });

    [upperCb, lowerCb, numberCb, symbolCb, ambiguousCb].forEach((cb) => {
      cb.addEventListener("change", () => generatePassword(false));
    });

    generateBtn.addEventListener("click", () => {
      generatePassword(true);
      window.ToolApp.showToast("已生成新密码");
    });

    copyBtn.addEventListener("click", async () => {
      const pw = outputEl.value;
      if (!pw) return;
      const ok = await window.ToolApp.copyText(pw);
      window.ToolApp.showToast(ok ? "密码已复制到剪贴板" : "复制失败，请手动选中复制");
    });

    historyClearBtn.addEventListener("click", () => {
      history.length = 0;
      renderHistory();
    });

    // 首次进入自动生成一条可用密码
    generatePassword(false);
  }

  document.addEventListener("DOMContentLoaded", initPasswordTool);
})();
