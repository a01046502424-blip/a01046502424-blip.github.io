(() => {
  'use strict';

  const MODEL_URL = new URL('./models', document.baseURI).href;
  const MAX_FILE_BYTES = 20 * 1024 * 1024;
  const MAX_CANVAS_SIDE = 1024;

  // 가장 가벼운 조합: Tiny Face Detector + Age/Gender Net (둘 다 같은 저장소의 /models/에서 로드)
  // 첫 패스에서 얼굴을 못 찾으면 더 큰 입력 크기로 한 번 더 시도합니다.
  const DETECTION_PASSES = [
    { inputSize: 416, scoreThreshold: 0.38 },
    { inputSize: 512, scoreThreshold: 0.25 }
  ];

  // 나중에 실제로 검증된 네이버 쇼핑 커넥트 링크가 생기면 아래 배열에 추가하세요.
  // 비어 있으면 화면의 추천 섹션은 숨겨진 채로 아무 자리표시자도 보이지 않습니다.
  // 예: { title: '상품명', description: '한 줄 설명', url: 'https://link.naver.com/...', cta: '자세히 보기' }
  const RECOMMENDED_ITEMS = [];

  const state = {
    modelStatus: 'idle', // idle | loading | ready | error
    backend: null,
    analyzing: false,
    hasPhoto: false,
    lastOutcome: null, // face | no_face | analysis_error
    result: null,
    error: null,
    sourceCanvas: null,
    photoSeq: 0,
    analyzedPhotoSeq: 0
  };

  const els = {};
  let modelPromise = null;
  let analyzeToken = 0;
  let currentObjectUrl = null;

  function $(id) {
    return document.getElementById(id);
  }

  function cacheElements() {
    [
      'modelBadge', 'modelBadgeText', 'modelError', 'retryModelBtn',
      'uploadZone', 'pickBtn', 'cameraBtn', 'fileInput', 'cameraInput',
      'fileError', 'previewSection', 'previewCanvas', 'analyzingOverlay',
      'analyzingText', 'changeBtn', 'resultSection', 'resultCard', 'ageValue',
      'ageBand', 'multiFaceNote', 'actualAge', 'compareMessage', 'compareHint',
      'noFaceCard', 'analysisErrorCard', 'analysisErrorText', 'analysisRetryBtn',
      'resultActions', 'retryPhotoBtn', 'recommendSection', 'recommendList'
    ].forEach((id) => { els[id] = $(id); });
  }

  function init() {
    cacheElements();
    bindEvents();
    renderRecommendedItems();
    updateModelUI();
    loadModels().catch(() => {
      // 모델 오류는 배지와 오류 배너로 표시됩니다.
    });
  }

  /* ------------------------------------------------------------------ */
  /* 모델 로딩                                                            */
  /* ------------------------------------------------------------------ */

  async function selectBackend() {
    const tf = window.faceapi && window.faceapi.tf;
    if (!tf) return null;

    const candidates = ['webgl', 'cpu'];
    for (const name of candidates) {
      try {
        const ok = await tf.setBackend(name);
        if (ok) {
          await tf.ready();
          state.backend = tf.getBackend ? tf.getBackend() : name;
          return state.backend;
        }
      } catch (error) {
        console.warn('[face-age] backend failed:', name, error);
      }
    }
    throw new Error('사용 가능한 분석 백엔드를 찾지 못했습니다.');
  }

  function loadModels() {
    if (modelPromise) return modelPromise;

    state.modelStatus = 'loading';
    state.error = null;
    updateModelUI();

    modelPromise = (async () => {
      if (!window.faceapi) {
        throw new Error('face-api.js 스크립트를 불러오지 못했습니다.');
      }

      await selectBackend();

      await Promise.all([
        window.faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        window.faceapi.nets.ageGenderNet.loadFromUri(MODEL_URL)
      ]);

      state.modelStatus = 'ready';
      updateModelUI();
      return true;
    })().catch((error) => {
      console.error('[face-age] model load failed:', error);
      state.modelStatus = 'error';
      state.error = (error && error.message) || String(error);
      modelPromise = null;
      updateModelUI();
      throw error;
    });

    return modelPromise;
  }

  function updateModelUI() {
    if (!els.modelBadge) return;

    els.modelBadge.classList.remove('is-loading', 'is-ready', 'is-error');

    if (state.modelStatus === 'ready') {
      els.modelBadge.classList.add('is-ready');
      els.modelBadgeText.textContent = '분석 준비 완료';
      els.modelError.hidden = true;
    } else if (state.modelStatus === 'error') {
      els.modelBadge.classList.add('is-error');
      els.modelBadgeText.textContent = '모델 오류';
      els.modelError.hidden = false;
    } else {
      els.modelBadge.classList.add('is-loading');
      els.modelBadgeText.textContent = state.modelStatus === 'loading' ? 'AI 모델 준비 중' : 'AI 모델 대기 중';
      els.modelError.hidden = true;
    }
  }

  /* ------------------------------------------------------------------ */
  /* 이벤트                                                               */
  /* ------------------------------------------------------------------ */

  function bindEvents() {
    els.pickBtn.addEventListener('click', () => els.fileInput.click());
    els.cameraBtn.addEventListener('click', () => els.cameraInput.click());
    els.changeBtn.addEventListener('click', () => els.fileInput.click());
    els.retryPhotoBtn.addEventListener('click', () => els.fileInput.click());

    els.fileInput.addEventListener('change', (event) => {
      const file = event.target.files && event.target.files[0];
      event.target.value = '';
      if (file) handleFile(file);
    });

    els.cameraInput.addEventListener('change', (event) => {
      const file = event.target.files && event.target.files[0];
      event.target.value = '';
      if (file) handleFile(file);
    });

    els.retryModelBtn.addEventListener('click', async () => {
      els.retryModelBtn.disabled = true;
      try {
        await loadModels();
        if (state.hasPhoto && state.lastOutcome !== 'face') analyzeCurrentCanvas();
      } catch (_) {
        // 오류 UI는 loadModels에서 갱신됩니다.
      } finally {
        els.retryModelBtn.disabled = false;
      }
    });

    els.analysisRetryBtn.addEventListener('click', () => analyzeCurrentCanvas());
    els.actualAge.addEventListener('input', updateCompare);

    // 드래그 앤 드롭
    ['dragenter', 'dragover'].forEach((type) => {
      els.uploadZone.addEventListener(type, (event) => {
        event.preventDefault();
        event.stopPropagation();
        els.uploadZone.classList.add('is-dragover');
      });
    });

    ['dragleave', 'drop'].forEach((type) => {
      els.uploadZone.addEventListener(type, (event) => {
        event.preventDefault();
        event.stopPropagation();
        els.uploadZone.classList.remove('is-dragover');
      });
    });

    els.uploadZone.addEventListener('drop', (event) => {
      const file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
      if (file) handleFile(file);
    });

    // 사진을 잘못 끌어다 놓아도 페이지가 사진으로 이동하지 않게 합니다.
    window.addEventListener('dragover', (event) => {
      if (event.dataTransfer && Array.from(event.dataTransfer.types || []).includes('Files')) {
        event.preventDefault();
      }
    });
    window.addEventListener('drop', (event) => {
      if (event.dataTransfer && Array.from(event.dataTransfer.types || []).includes('Files')) {
        event.preventDefault();
      }
    });

    window.addEventListener('pagehide', () => {
      if (currentObjectUrl) URL.revokeObjectURL(currentObjectUrl);
      currentObjectUrl = null;
    });
  }

  /* ------------------------------------------------------------------ */
  /* 사진 선택 및 캔버스 준비                                              */
  /* ------------------------------------------------------------------ */

  function showFileError(message) {
    els.fileError.textContent = message;
    els.fileError.hidden = false;
  }

  function clearFileError() {
    els.fileError.textContent = '';
    els.fileError.hidden = true;
  }

  function loadImageFromUrl(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('이미지를 열 수 없습니다.'));
      img.src = url;
    });
  }

  function setupCanvas(img) {
    const naturalWidth = img.naturalWidth || img.width;
    const naturalHeight = img.naturalHeight || img.height;
    if (!naturalWidth || !naturalHeight) throw new Error('이미지 크기를 읽을 수 없습니다.');

    const scale = Math.min(1, MAX_CANVAS_SIDE / Math.max(naturalWidth, naturalHeight));
    const width = Math.max(1, Math.round(naturalWidth * scale));
    const height = Math.max(1, Math.round(naturalHeight * scale));

    const source = document.createElement('canvas');
    source.width = width;
    source.height = height;
    const sourceCtx = source.getContext('2d');
    sourceCtx.imageSmoothingEnabled = true;
    sourceCtx.imageSmoothingQuality = 'high';
    sourceCtx.drawImage(img, 0, 0, width, height);
    state.sourceCanvas = source;

    els.previewCanvas.width = width;
    els.previewCanvas.height = height;
    redrawBasePhoto();
  }

  function getPreviewContext() {
    return els.previewCanvas.getContext('2d', { willReadFrequently: true });
  }

  function redrawBasePhoto() {
    if (!state.sourceCanvas) return;
    const ctx = getPreviewContext();
    ctx.clearRect(0, 0, els.previewCanvas.width, els.previewCanvas.height);
    ctx.drawImage(state.sourceCanvas, 0, 0);
  }

  async function handleFile(file) {
    if (!file) return;
    clearFileError();

    if (!file.type || !file.type.startsWith('image/')) {
      showFileError('사진 파일만 올릴 수 있어요. JPG·PNG·WebP 사진을 골라 주세요.');
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      showFileError('사진 용량이 너무 커요. 20MB 이하의 사진을 골라 주세요.');
      return;
    }

    const objectUrl = URL.createObjectURL(file);

    let img;
    try {
      img = await loadImageFromUrl(objectUrl);
    } catch (_) {
      URL.revokeObjectURL(objectUrl);
      showFileError('이 사진을 열 수 없어요. JPG·PNG·WebP 형식의 사진으로 다시 시도해 주세요.');
      return;
    }

    // 새 사진이 정상적으로 열린 뒤에만 기존 상태를 교체합니다.
    analyzeToken += 1;
    state.analyzing = false;
    if (currentObjectUrl) URL.revokeObjectURL(currentObjectUrl);
    currentObjectUrl = objectUrl;

    try {
      setupCanvas(img);
    } catch (_) {
      showFileError('이 사진은 분석할 수 없어요. 다른 사진으로 다시 시도해 주세요.');
      return;
    }

    state.hasPhoto = true;
    state.photoSeq += 1;
    els.uploadZone.hidden = true;
    els.previewSection.hidden = false;
    resetResultUI();
    await analyzeCurrentCanvas();
  }

  function resetResultUI() {
    state.result = null;
    state.lastOutcome = null;
    els.resultSection.hidden = true;
    els.resultCard.hidden = true;
    els.noFaceCard.hidden = true;
    els.analysisErrorCard.hidden = true;
    els.resultActions.hidden = false;
    els.multiFaceNote.hidden = true;
    els.analyzingOverlay.hidden = true;
    els.actualAge.value = '';
    els.compareMessage.textContent = '';
    els.compareMessage.removeAttribute('data-tone');
    els.compareHint.hidden = true;
    redrawBasePhoto();
  }

  /* ------------------------------------------------------------------ */
  /* 분석                                                                 */
  /* ------------------------------------------------------------------ */

  async function analyzeCurrentCanvas() {
    if (!state.sourceCanvas) return;

    const token = ++analyzeToken;
    state.analyzing = true;
    state.result = null;
    state.lastOutcome = null;
    state.error = null;

    els.resultSection.hidden = true;
    els.analyzingOverlay.hidden = false;
    els.analyzingText.textContent = state.modelStatus === 'ready'
      ? '기기 안에서 얼굴을 찾고 나이를 추정하는 중...'
      : '기기 안 AI 모델을 불러오고 있어요...';

    try {
      await loadModels();
      if (token !== analyzeToken) return;

      els.analyzingText.textContent = '기기 안에서 얼굴을 찾고 나이를 추정하는 중...';

      // 분석은 기기 안에서 계산되느라 화면이 잠깐 멈출 수 있어요.
      // 그 전에 로딩 안내가 실제로 그려지도록 잠깐 화면에 시간을 줍니다.
      await new Promise((resolve) => setTimeout(resolve, 80));
      if (token !== analyzeToken) return;

      let predictions = [];
      let usedPass = null;

      for (const pass of DETECTION_PASSES) {
        if (token !== analyzeToken) return;
        const options = new window.faceapi.TinyFaceDetectorOptions({
          inputSize: pass.inputSize,
          scoreThreshold: pass.scoreThreshold
        });
        predictions = await window.faceapi
          .detectAllFaces(els.previewCanvas, options)
          .withAgeAndGender();

        if (predictions && predictions.length > 0) {
          usedPass = pass;
          break;
        }
      }

      if (token !== analyzeToken) return;

      if (!predictions || predictions.length === 0) {
        state.lastOutcome = 'no_face';
        showNoFace();
        return;
      }

      const ranked = predictions.slice().sort((a, b) => boxArea(b.detection.box) - boxArea(a.detection.box));
      const best = ranked[0];
      const rawAge = Number(best.age);
      if (!Number.isFinite(rawAge)) {
        throw new Error('나이 추정값을 읽지 못했습니다.');
      }

      const age = Math.max(1, Math.min(100, Math.round(rawAge)));
      const box = best.detection.box;

      state.result = {
        age,
        faceCount: predictions.length,
        box: {
          x: Number(box.x) || 0,
          y: Number(box.y) || 0,
          width: Number(box.width) || 0,
          height: Number(box.height) || 0
        },
        detectionScore: Number(best.detection.score) || 0,
        inputSize: usedPass.inputSize
      };
      state.lastOutcome = 'face';

      drawOverlay(state.result.box, age);
      showResult(state.result);
    } catch (error) {
      if (token !== analyzeToken) return;
      console.error('[face-age] analysis failed:', error);
      state.error = (error && error.message) || String(error);
      state.lastOutcome = 'analysis_error';
      showAnalysisError();
    } finally {
      if (token === analyzeToken) {
        state.analyzing = false;
        els.analyzingOverlay.hidden = true;
      }
    }
  }

  function boxArea(box) {
    return (Number(box.width) || 0) * (Number(box.height) || 0);
  }

  function describeAgeBand(age) {
    if (age < 10) return '10살 미만 어린이 느낌';
    if (age >= 100) return '100세 이상 느낌';
    const tens = Math.floor(age / 10) * 10;
    const position = age - tens;
    const part = position <= 3 ? '초반' : position <= 6 ? '중반' : '후반';
    return `${tens}대 ${part} 느낌`;
  }

  function showResult(result) {
    state.lastOutcome = 'face';
    state.analyzedPhotoSeq = state.photoSeq;
    els.resultSection.hidden = false;
    els.resultCard.hidden = false;
    els.noFaceCard.hidden = true;
    els.analysisErrorCard.hidden = true;
    els.resultActions.hidden = false;

    els.ageValue.textContent = String(result.age);
    els.ageBand.textContent = describeAgeBand(result.age);

    if (result.faceCount > 1) {
      els.multiFaceNote.textContent = `사진에서 ${result.faceCount}명의 얼굴을 찾았어요. 가장 크게 나온 얼굴을 기준으로 분석했어요.`;
      els.multiFaceNote.hidden = false;
    } else {
      els.multiFaceNote.textContent = '';
      els.multiFaceNote.hidden = true;
    }

    els.actualAge.value = '';
    els.compareMessage.textContent = '';
    els.compareMessage.removeAttribute('data-tone');
    els.compareHint.hidden = true;

    // 결과 카드가 나타날 때 짧게 떠오르는 효과
    els.resultCard.classList.remove('pop');
    void els.resultCard.offsetWidth;
    els.resultCard.classList.add('pop');
  }

  function showNoFace() {
    state.analyzedPhotoSeq = state.photoSeq;
    els.resultSection.hidden = false;
    els.resultCard.hidden = true;
    els.noFaceCard.hidden = false;
    els.analysisErrorCard.hidden = true;
    els.resultActions.hidden = false;
  }

  function showAnalysisError() {
    state.analyzedPhotoSeq = state.photoSeq;
    const modelFailed = state.modelStatus === 'error';
    els.analysisErrorText.textContent = modelFailed
      ? '분석 모델을 불러오지 못했어요. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.'
      : '분석 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요.';

    els.resultSection.hidden = false;
    els.resultCard.hidden = true;
    els.noFaceCard.hidden = true;
    els.analysisErrorCard.hidden = false;
    els.resultActions.hidden = false;
  }

  /* ------------------------------------------------------------------ */
  /* 얼굴 영역 오버레이                                                    */
  /* ------------------------------------------------------------------ */

  function roundRectPath(ctx, x, y, width, height, radius) {
    const r = Math.max(0, Math.min(radius, width / 2, height / 2));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r);
    ctx.closePath();
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function drawOverlay(box, age) {
    redrawBasePhoto();

    const canvas = els.previewCanvas;
    const ctx = getPreviewContext();
    const width = canvas.width;
    const height = canvas.height;

    const bx = clamp(box.x, 2, width - 3);
    const by = clamp(box.y, 2, height - 3);
    const bw = clamp(box.width, 2, width - bx - 2);
    const bh = clamp(box.height, 2, height - by - 2);
    const lineWidth = Math.max(3, Math.round(width * 0.0055));
    const radius = Math.max(8, Math.round(Math.min(bw, bh) * 0.09));

    ctx.save();
    ctx.lineJoin = 'round';

    // 어두운 테두리를 먼저 깔아 밝은 배경에서도 잘 보이게 합니다.
    roundRectPath(ctx, bx, by, bw, bh, radius);
    ctx.strokeStyle = 'rgba(15, 22, 36, 0.62)';
    ctx.lineWidth = lineWidth + 3;
    ctx.stroke();

    roundRectPath(ctx, bx, by, bw, bh, radius);
    ctx.strokeStyle = '#ff806b';
    ctx.lineWidth = lineWidth;
    ctx.stroke();

    // 라벨
    const fontSize = Math.max(15, Math.round(width * 0.03));
    const padX = Math.round(fontSize * 0.64);
    const pillHeight = Math.round(fontSize * 1.95);
    const gap = Math.max(4, Math.round(fontSize * 0.34));
    const dotSize = Math.max(5, Math.round(fontSize * 0.34));
    const labelText = `AI 추정 ${age}세`;

    ctx.font = `800 ${fontSize}px "FaceAge KR", "Apple SD Gothic Neo", sans-serif`;
    ctx.textBaseline = 'middle';
    const textWidth = ctx.measureText(labelText).width;
    const pillWidth = Math.ceil(padX * 2 + dotSize * 2 + fontSize * 0.4 + textWidth);

    let px = clamp(bx, 3, width - pillWidth - 3);
    if (width - pillWidth - 3 < 3) px = 3;
    let py = by - pillHeight - gap;
    if (py < 3) py = by + bh + gap;
    if (py + pillHeight > height - 3) py = Math.max(3, height - pillHeight - 3);

    roundRectPath(ctx, px, py, pillWidth, pillHeight, pillHeight / 2);
    ctx.fillStyle = 'rgba(23, 33, 54, 0.94)';
    ctx.fill();

    ctx.fillStyle = '#ff947f';
    ctx.beginPath();
    ctx.arc(px + padX + dotSize / 2, py + pillHeight / 2, dotSize / 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.fillText(labelText, px + padX + dotSize + fontSize * 0.4, py + pillHeight / 2 + 0.5);
    ctx.restore();
  }

  /* ------------------------------------------------------------------ */
  /* 실제 나이 비교                                                        */
  /* ------------------------------------------------------------------ */

  function updateCompare() {
    const raw = els.actualAge.value.trim();
    els.compareMessage.removeAttribute('data-tone');

    if (!raw) {
      els.compareMessage.textContent = '';
      els.compareHint.hidden = true;
      return;
    }

    const actual = Number(raw);
    if (!Number.isInteger(actual) || actual < 1 || actual > 100) {
      els.compareMessage.textContent = '1~100 사이의 나이를 숫자로 입력해 주세요.';
      els.compareMessage.setAttribute('data-tone', 'invalid');
      els.compareHint.hidden = true;
      return;
    }

    if (!state.result || !state.result.age) return;

    const estimated = state.result.age;
    const diff = actual - estimated; // 양수: 실제보다 어리게 추정

    els.compareHint.hidden = false;

    if (Math.abs(diff) <= 1) {
      els.compareMessage.textContent = diff === 0
        ? '실제 나이와 똑같이 추정됐어요.'
        : '실제 나이와 1살 차이로 거의 비슷해요.';
      els.compareMessage.setAttribute('data-tone', 'close');
    } else if (diff > 1) {
      els.compareMessage.textContent = `실제 나이보다 ${diff}살 어리게 보여요.`;
      els.compareMessage.setAttribute('data-tone', 'younger');
    } else {
      els.compareMessage.textContent = `실제 나이보다 ${Math.abs(diff)}살 많게 추정됐어요.`;
      els.compareMessage.setAttribute('data-tone', 'older');
    }
  }

  /* ------------------------------------------------------------------ */
  /* 추천 아이템 (지금은 비어 있어 숨김)                                    */
  /* ------------------------------------------------------------------ */

  function renderRecommendedItems() {
    if (!Array.isArray(RECOMMENDED_ITEMS) || RECOMMENDED_ITEMS.length === 0) {
      els.recommendSection.hidden = true;
      return;
    }

    const fragment = document.createDocumentFragment();
    RECOMMENDED_ITEMS.forEach((item) => {
      if (!item || !item.title || !item.url) return;
      const li = document.createElement('li');
      li.className = 'recommend-item';

      const a = document.createElement('a');
      a.href = item.url;
      a.target = '_blank';
      a.rel = 'sponsored noopener noreferrer';

      const strong = document.createElement('strong');
      strong.textContent = item.title;
      a.appendChild(strong);

      if (item.description) {
        const span = document.createElement('span');
        span.textContent = item.description;
        a.appendChild(span);
      }

      li.appendChild(a);
      fragment.appendChild(li);
    });

    els.recommendList.replaceChildren(fragment);
    els.recommendSection.hidden = els.recommendList.childElementCount === 0;
  }

  /* ------------------------------------------------------------------ */
  /* 검증용 읽기 전용 디버그 API (UI에는 보이지 않음)                       */
  /* ------------------------------------------------------------------ */

  window.__faceAgeApp = {
    getState() {
      return {
        modelStatus: state.modelStatus,
        backend: state.backend,
        analyzing: state.analyzing,
        hasPhoto: state.hasPhoto,
        photoSeq: state.photoSeq,
        analyzedPhotoSeq: state.analyzedPhotoSeq,
        lastOutcome: state.lastOutcome,
        result: state.result ? { ...state.result, box: { ...state.result.box } } : null,
        error: state.error,
        modelUrl: MODEL_URL,
        recommendSectionVisible: !els.recommendSection.hidden
      };
    },
    getResources() {
      return performance.getEntriesByType('resource')
        .filter((entry) => /face-api|models\/|styles\.css|app\.js|NotoSansKR/.test(entry.name))
        .map((entry) => ({
          name: entry.name.replace(window.location.origin, ''),
          initiatorType: entry.initiatorType,
          transferSize: entry.transferSize,
          encodedBodySize: entry.encodedBodySize,
          durationMs: Math.round(entry.duration)
        }));
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
